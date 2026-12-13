# System Architecture — EcoVision AI

## Architectural Overview
EcoVision AI follows a clean **three-tier client–server architecture** separating presentation, business/AI orchestration, and persistence:

1. **Presentation Tier (`frontend/`)**:
   - Single-Page Application built with **React 18**, **Vite**, **Tailwind CSS**, and **React Router**.
   - Communicates exclusively over REST APIs via **Axios** (`src/services/api.js`) with JWT Bearer token injection.
   - Never contains AI provider credentials or direct database logic.

2. **Application & AI Tier (`backend/app/`)**:
   - **FastAPI** application serving versioned `/api/*` endpoints with automatic OpenAPI docs (`/docs`).
   - **Security (`core/security.py`)**: Password hashing via `bcrypt`, stateless JWT signing/verification via `PyJWT`, and `get_current_user` dependency enforcement.
   - **Storage Validation (`services/storage_service.py`)**: Enforces extension, MIME, max file size, and actual image decoding via `Pillow` before storing files under UUID filenames.
   - **Vision AI (`services/ai_service.py`)**: Calls Google Gemini Vision via the official `google-genai` SDK using structured Pydantic JSON output (`response_schema`). Rejects unrelated or low-confidence images (`HTTP 422`). Falls back cleanly to a clearly labeled **Demo Mode** when `GEMINI_API_KEY` is not set.
   - **Recommendation Engine (`services/recommendation_service.py`)**: Maps each category to practical instructions, preparation steps, environmental benefits, and local acceptance caveats.

3. **Data Tier (`backend/ecovision.db` + `backend/uploads/`)**:
   - **SQLite** relational database managed via **SQLAlchemy 2.0 ORM**.
   - Local upload directory storing validated user images referenced by UUID filenames and served exclusively to the owning user via `/api/waste/{record_id}/image`.
