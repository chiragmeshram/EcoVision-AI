# EcoVision AI — AI-Powered Waste Identification and Recycling Recommendation System

EcoVision AI is a full-stack web application that helps users identify waste materials from uploaded images and receive practical, category-specific recycling and disposal guidance.

---

## 1. Problem Statement

Improper waste segregation at the source is a leading cause of recycling contamination. When food residue, liquids, or non-recyclable plastics are mixed into dry recycling bins, entire batches of otherwise recyclable paper, cardboard, and plastic are rejected and sent to landfills. Many residents and students also face uncertainty over which bin to use and how to prepare items safely before disposal.

## 2. Objectives

- Provide an intuitive web interface where users can upload waste images and obtain structured material classifications.
- Classify waste items across five primary streams: **Plastic**, **Paper**, **Metal**, **Glass**, and **Organic**.
- Deliver practical, contamination-aware preparation steps, bin recommendations, and disposal methods without assuming universal municipal acceptance.
- Persist each user's waste identification history in SQLite to power real-time dashboard analytics.
- Keep AI credentials secure on the server and provide a clearly labeled **Demo Mode** when no Gemini API key is configured.

## 3. Key Features

- **JWT Authentication & Security**: Registration, login, bcrypt password hashing, bearer JWT protection, and strict per-user record isolation.
- **Drag-and-Drop Image Upload**: Live preview, client + server validation for image type (`JPG`, `JPEG`, `PNG`, `WEBP`), integrity verification via Pillow, and 5 MB max size enforcement.
- **Gemini Vision Integration (`google-genai`)**: Structured JSON schema classification identifying waste name, category, material type, biodegradability, confidence score, suggested bin, and short explanation, while rejecting unrelated or low-confidence images.
- **Transparent Demo Mode**: Automatically activates when `GEMINI_API_KEY` is omitted, clearly marking predictions as simulated and omitting fabricated AI confidence scores.
- **Practical Recycling Recommendations**: Detailed guidelines, preparation steps, disposal methods, environmental benefits, and local facility acceptance caveats for all five categories.
- **Analytics Dashboard & History**: Real database counts, SVG category distribution chart, biodegradable vs. non-biodegradable breakdown, searchable/filterable history, and record deletion.

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS v4, React Router v7, Lucide React, Axios |
| **Backend** | Python, FastAPI, SQLAlchemy, Pydantic v2, PyJWT, bcrypt, Pillow |
| **AI / Vision** | Google Gemini Vision API (`google-genai` official SDK) |
| **Database** | SQLite |
| **Testing** | Pytest, FastAPI `TestClient` |

## 5. System Modules

1. **User Authentication** (`backend/app/routes/auth.py`, `backend/app/core/security.py`)
2. **Image Upload & Storage Validation** (`backend/app/services/storage_service.py`, `frontend/src/components/ImageDropzone.jsx`)
3. **AI Waste Identification** (`backend/app/services/ai_service.py`)
4. **Waste Classification Display** (`frontend/src/pages/ResultsPage.jsx`)
5. **Recycling Recommendations & Guide** (`backend/app/services/recommendation_service.py`, `frontend/src/pages/RecyclingGuidePage.jsx`)
6. **Dashboard & Analytics** (`backend/app/routes/dashboard.py`, `frontend/src/pages/DashboardPage.jsx`)

## 6. System Architecture

```text
React + Vite Frontend (Port 5173)
        │  HTTPS / JSON + Multipart Form-Data (Bearer JWT)
        ▼
FastAPI REST Backend (Port 8000)
  ├── Auth & JWT Middleware
  ├── Image Validation & UUID Storage (backend/uploads/)
  ├── AI Vision Service ──► Google Gemini API (or Demo Mode fallback)
  ├── Recycling Recommendation Engine
  └── SQLAlchemy ORM ──► SQLite Database (backend/ecovision.db)
```

For deeper documentation, see:
- [Problem Statement](docs/problem_statement.md)
- [System Architecture](docs/system_architecture.md)
- [Database Design](docs/database_design.md)
- [API Documentation](docs/api_documentation.md)
- [AI Usage Log](docs/AI_USAGE_LOG.md)

## 7. Installation Instructions

### Prerequisites
- Python 3.11+ (tested on Python 3.13.8)
- Node.js 20+ and npm (tested on Node v24.18.0)

### Backend Setup
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

### Frontend Setup
```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

## 8. Configuring the Gemini API Key

1. Obtain an API key from Google AI Studio.
2. Open `backend/.env` and set:
   ```env
   GEMINI_API_KEY="your-actual-gemini-api-key"
   GEMINI_MODEL="gemini-3.5-flash-lite"
   ```
3. **Never** place `GEMINI_API_KEY` inside `frontend/.env` or commit `.env` files to Git.
4. If `GEMINI_API_KEY` is left empty, EcoVision AI automatically runs in **Demo Mode** with clear UI notices.

## 9. Running the Application

### Terminal 1 — Start Backend (FastAPI)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```
Interactive API docs: `http://127.0.0.1:8000/docs`

### Terminal 2 — Start Frontend (Vite)
```powershell
cd frontend
npm run dev
```
Web app URL: `http://localhost:5173`

### Running Backend Tests
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

## 10. API Endpoints Summary

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health & active AI mode (`gemini` or `demo`) |
| `POST` | `/api/auth/register` | Public | Register user and issue JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user profile |
| `POST` | `/api/waste/analyze` | Bearer JWT | Upload & classify waste image |
| `GET` | `/api/waste/history` | Bearer JWT | List user's waste records |
| `GET` | `/api/waste/{record_id}` | Bearer JWT | Get single record + recommendations |
| `GET` | `/api/waste/{record_id}/image` | Bearer JWT | Fetch uploaded waste image (owner only) |
| `DELETE` | `/api/waste/{record_id}` | Bearer JWT | Delete record & uploaded image |
| `GET` | `/api/recommendations` | Public | List all 5 category guidelines |
| `GET` | `/api/recommendations/{category}` | Public | Get guidelines for one category |
| `GET` | `/api/dashboard/stats` | Bearer JWT | Real DB counts & category distribution |

## 11. Screenshots

> Add screenshots of your running application here (e.g., `docs/screenshots/landing.png`, `docs/screenshots/dashboard.png`, `docs/screenshots/identify.png`, `docs/screenshots/results.png`) when preparing your final project submission.

## 12. Future Scope

- Municipal recycling rule lookup by postal/ZIP code.
- Multi-item object detection within a single photograph.
- Hazardous & e-waste category expansion with nearby drop-off center maps.
- Exportable monthly sustainability reports (CSV/PDF).
