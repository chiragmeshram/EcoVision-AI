# API Documentation — EcoVision AI

Base URL (Local Development): `http://127.0.0.1:8000`
Interactive OpenAPI / Swagger Docs: `http://127.0.0.1:8000/docs`

Protected endpoints require header:
`Authorization: Bearer <access_token>`

---

## System

### `GET /api/health`
Returns service health and current AI engine mode (`"gemini"` or `"demo"`).

---

## Authentication

### `POST /api/auth/register`
Creates a new user account.
- **Request JSON**: `{ "name": "Alex Morgan", "email": "alex@example.com", "password": "password123" }`
- **Response (`201 Created`)**: `{ "access_token": "...", "token_type": "bearer", "user": { "id": 1, "name": "...", "email": "...", "created_at": "..." } }`
- **Errors**: `409 Conflict` if email is already registered.

### `POST /api/auth/login`
Authenticates an existing user.
- **Request JSON**: `{ "email": "alex@example.com", "password": "password123" }`
- **Response (`200 OK`)**: `TokenResponse`
- **Errors**: `401 Unauthorized` on invalid credentials.

### `GET /api/auth/me` *(Protected)*
Returns the current authenticated user's profile.

---

## Waste Identification & History

### `POST /api/waste/analyze` *(Protected)*
Accepts `multipart/form-data` with field `file` (`JPG`, `JPEG`, `PNG`, `WEBP`, max 5 MB).
- **Response (`201 Created`)**:
  ```json
  {
    "record": {
      "id": 1,
      "user_id": 1,
      "image_filename": "a1b2c3.png",
      "waste_name": "PET Water Bottle",
      "category": "Plastic",
      "material_type": "PET (#1 Plastic)",
      "biodegradable": false,
      "confidence": 0.94,
      "ai_explanation": "...",
      "suggested_bin": "Dry Recyclables Bin",
      "is_demo": false,
      "created_at": "2026-12-09T01:20:00Z"
    },
    "recommendation": { "..." : "..." },
    "analysis_mode": "gemini"
  }
  ```
- **Errors**: `400 Bad Request` (invalid format/corrupted), `413 Request Entity Too Large` (oversized), `422 Unprocessable Entity` (unrelated/uncertain image), `502 Bad Gateway` (external Gemini API failure).

### `GET /api/waste/history` *(Protected)*
Query params: optional `category`, `limit` (default 50), `offset` (default 0).
- **Response (`200 OK`)**: `{ "items": [WasteRecordResponse], "total": 12 }`

### `GET /api/waste/{record_id}` *(Protected)*
Returns `WasteAnalysisResponse` (`record`, `recommendation`, `analysis_mode`) if owned by the current user (`404` otherwise).

### `GET /api/waste/{record_id}/image` *(Protected)*
Streams the uploaded image file if owned by the current user (`404` otherwise).

### `DELETE /api/waste/{record_id}` *(Protected)*
Deletes the record and its stored upload file (`404` if not owned by user).

---

## Recycling Recommendations

### `GET /api/recommendations`
Returns recycling guidelines for all five supported categories.

### `GET /api/recommendations/{category}`
Returns recycling guidelines for one of `Plastic`, `Paper`, `Metal`, `Glass`, `Organic` (`404` for unsupported categories).

---

## Dashboard & Analytics

### `GET /api/dashboard/stats` *(Protected)*
Computes real-time counts from the authenticated user's database records:
- `total_identified`
- `plastic_count`, `paper_count`, `metal_count`, `glass_count`, `organic_count`
- `biodegradable_count`, `non_biodegradable_count`
- `category_distribution` (count and percentage per category)
- `recent_records` (up to 5 latest records)
- `ai_mode` (`"gemini"` or `"demo"`)
