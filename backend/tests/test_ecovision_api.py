from unittest.mock import patch

from app.services.ai_service import (
    UnrelatedOrUncertainWasteError,
    WasteClassificationOutput,
)
from tests.conftest import make_test_image_bytes


def _register_and_get_headers(client, name="Alice Eco", email="alice@example.com", password="password123"):
    res = client.post(
        "/api/auth/register",
        json={"name": name, "email": email, "password": password},
    )
    assert res.status_code == 201, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_user_registration_success(test_env):
    res = test_env.post(
        "/api/auth/register",
        json={
            "name": "Maya Green",
            "email": "maya@ecovision.com",
            "password": "StrongPassword123",
        },
    )
    assert res.status_code == 201, res.text
    data = res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "maya@ecovision.com"
    assert data["user"]["name"] == "Maya Green"
    assert "hashed_password" not in data["user"]


def test_duplicate_email_rejection(test_env):
    payload = {
        "name": "Maya Green",
        "email": "maya@ecovision.com",
        "password": "StrongPassword123",
    }
    first = test_env.post("/api/auth/register", json=payload)
    assert first.status_code == 201, first.text

    duplicate = test_env.post("/api/auth/register", json=payload)
    assert duplicate.status_code == 409
    assert "already exists" in duplicate.json()["detail"].lower()


def test_successful_login_and_me(test_env):
    _register_and_get_headers(test_env, name="Liam", email="liam@test.com", password="secret123")

    login_res = test_env.post(
        "/api/auth/login",
        json={"email": "liam@test.com", "password": "secret123"},
    )
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]

    me_res = test_env.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "liam@test.com"
    assert me_res.json()["name"] == "Liam"


def test_incorrect_password_rejection(test_env):
    _register_and_get_headers(test_env, name="Liam", email="liam@test.com", password="secret123")

    bad_login = test_env.post(
        "/api/auth/login",
        json={"email": "liam@test.com", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401
    assert "invalid" in bad_login.json()["detail"].lower()


def test_authentication_protection(test_env):
    assert test_env.get("/api/auth/me").status_code == 401
    assert test_env.get("/api/waste/history").status_code == 401
    assert test_env.get("/api/dashboard/stats").status_code == 401

    invalid_headers = {"Authorization": "Bearer not.a.valid.jwt"}
    assert test_env.get("/api/auth/me", headers=invalid_headers).status_code == 401


def test_unsupported_image_rejection(test_env):
    headers = _register_and_get_headers(test_env)

    # Non-image extension / MIME
    res_txt = test_env.post(
        "/api/waste/analyze",
        headers=headers,
        files={"file": ("notes.txt", b"hello world", "text/plain")},
    )
    assert res_txt.status_code == 400

    # Spoofed extension with invalid image bytes
    res_fake = test_env.post(
        "/api/waste/analyze",
        headers=headers,
        files={"file": ("fake.png", b"not-actually-a-png", "image/png")},
    )
    assert res_fake.status_code == 400


def test_oversized_image_rejection(test_env):
    headers = _register_and_get_headers(test_env)
    # MAX_UPLOAD_SIZE_MB is set to 1 in test_env fixture
    oversized_bytes = b"\x89PNG" + (b"0" * (1024 * 1024 + 100))
    res = test_env.post(
        "/api/waste/analyze",
        headers=headers,
        files={"file": ("huge.png", oversized_bytes, "image/png")},
    )
    assert res.status_code == 413


def test_waste_analysis_with_mocked_ai_response(test_env):
    headers = _register_and_get_headers(test_env)
    img_bytes = make_test_image_bytes("PNG")

    mocked_output = WasteClassificationOutput(
        waste_name="PET Water Bottle",
        category="Plastic",
        material_type="PET (#1 Plastic)",
        biodegradable=False,
        confidence=0.94,
        ai_explanation="Transparent ribbed bottle neck and PET base clearly indicate a #1 plastic beverage bottle.",
        suggested_bin="Dry Recyclables Bin",
        is_demo=False,
    )

    with patch("app.routes.waste.analyze_waste_image", return_value=mocked_output) as mock_ai:
        res = test_env.post(
            "/api/waste/analyze",
            headers=headers,
            files={"file": ("bottle.png", img_bytes, "image/png")},
        )

    assert res.status_code == 201, res.text
    mock_ai.assert_called_once()
    body = res.json()
    assert body["analysis_mode"] == "gemini"
    assert body["record"]["waste_name"] == "PET Water Bottle"
    assert body["record"]["category"] == "Plastic"
    assert body["record"]["confidence"] == 0.94
    assert body["record"]["biodegradable"] is False
    assert body["recommendation"]["category"] == "Plastic"
    assert len(body["recommendation"]["preparation_steps"]) > 0


def test_unrelated_image_rejected_by_ai_service(test_env):
    headers = _register_and_get_headers(test_env)
    img_bytes = make_test_image_bytes("JPEG")

    with patch(
        "app.routes.waste.analyze_waste_image",
        side_effect=UnrelatedOrUncertainWasteError("Image appears to be a portrait, not a waste item."),
    ):
        res = test_env.post(
            "/api/waste/analyze",
            headers=headers,
            files={"file": ("portrait.jpg", img_bytes, "image/jpeg")},
        )

    assert res.status_code == 422
    assert "portrait" in res.json()["detail"].lower()


def test_demo_mode_is_clearly_labeled_without_fake_confidence(test_env):
    headers = _register_and_get_headers(test_env)
    img_bytes = make_test_image_bytes("PNG")

    res = test_env.post(
        "/api/waste/analyze",
        headers=headers,
        files={"file": ("aluminum_can.png", img_bytes, "image/png")},
    )
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["analysis_mode"] == "demo"
    assert body["record"]["is_demo"] is True
    assert body["record"]["confidence"] is None
    assert body["record"]["category"] == "Metal"
    assert "demo mode" in body["record"]["ai_explanation"].lower()


def test_recycling_recommendations_endpoints(test_env):
    for category in ["Plastic", "Paper", "Metal", "Glass", "Organic"]:
        res = test_env.get(f"/api/recommendations/{category.lower()}")
        assert res.status_code == 200
        data = res.json()
        assert data["category"] == category
        assert len(data["key_guidelines"]) >= 2
        assert len(data["recycling_instructions"]) >= 2
        assert len(data["preparation_steps"]) >= 2
        assert len(data["environmental_benefits"]) >= 2
        assert data["local_facility_note"]

    bad_res = test_env.get("/api/recommendations/electronics")
    assert bad_res.status_code == 404


def test_dashboard_stats_and_user_isolation(test_env):
    alice_headers = _register_and_get_headers(test_env, name="Alice", email="alice@test.com")
    bob_headers = _register_and_get_headers(test_env, name="Bob", email="bob@test.com")

    samples = [
        WasteClassificationOutput(
            waste_name="PET Bottle",
            category="Plastic",
            material_type="PET",
            biodegradable=False,
            confidence=0.91,
            ai_explanation="Clear plastic bottle.",
            suggested_bin="Dry Recyclables",
            is_demo=False,
        ),
        WasteClassificationOutput(
            waste_name="Banana Peel",
            category="Organic",
            material_type="Food Biomass",
            biodegradable=True,
            confidence=0.96,
            ai_explanation="Organic fruit peel.",
            suggested_bin="Compost Bin",
            is_demo=False,
        ),
        WasteClassificationOutput(
            waste_name="Cardboard Box",
            category="Paper",
            material_type="Corrugated Cardboard",
            biodegradable=False,
            confidence=0.89,
            ai_explanation="Brown corrugated cardboard.",
            suggested_bin="Paper Bin",
            is_demo=False,
        ),
    ]

    alice_record_ids = []
    for sample in samples:
        with patch("app.routes.waste.analyze_waste_image", return_value=sample):
            res = test_env.post(
                "/api/waste/analyze",
                headers=alice_headers,
                files={"file": ("item.png", make_test_image_bytes(), "image/png")},
            )
            assert res.status_code == 201
            alice_record_ids.append(res.json()["record"]["id"])

    # Verify Alice's dashboard stats match real DB records
    stats_res = test_env.get("/api/dashboard/stats", headers=alice_headers)
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total_identified"] == 3
    assert stats["plastic_count"] == 1
    assert stats["organic_count"] == 1
    assert stats["paper_count"] == 1
    assert stats["metal_count"] == 0
    assert stats["glass_count"] == 0
    assert stats["biodegradable_count"] == 1
    assert stats["non_biodegradable_count"] == 2
    assert len(stats["recent_records"]) == 3

    # Verify Bob sees 0 records and cannot access or delete Alice's records
    bob_stats = test_env.get("/api/dashboard/stats", headers=bob_headers).json()
    assert bob_stats["total_identified"] == 0
    bob_history = test_env.get("/api/waste/history", headers=bob_headers).json()
    assert bob_history["total"] == 0

    alice_id = alice_record_ids[0]
    assert test_env.get(f"/api/waste/{alice_id}", headers=bob_headers).status_code == 404
    assert test_env.get(f"/api/waste/{alice_id}/image", headers=bob_headers).status_code == 404
    assert test_env.delete(f"/api/waste/{alice_id}", headers=bob_headers).status_code == 404

    # Alice can view her image and delete her own record
    assert test_env.get(f"/api/waste/{alice_id}/image", headers=alice_headers).status_code == 200
    assert test_env.delete(f"/api/waste/{alice_id}", headers=alice_headers).status_code == 200
    updated_stats = test_env.get("/api/dashboard/stats", headers=alice_headers).json()
    assert updated_stats["total_identified"] == 2
