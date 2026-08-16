# PortfolioForge — AI Portfolio & Resume Maker
> **Build Your Professional Identity in Minutes**

PortfolioForge is a production-grade full-stack SaaS platform designed to build AI-powered portfolio websites, craft ATS-compliant resumes, and audit resumes against job descriptions with zero-hallucination accuracy.

---

## 🌟 Core Features

1. **AI Portfolio Builder**:
   - 5-step intuitive wizard (Basic Info &rarr; Resume Upload / Paste &rarr; Real Extraction &rarr; 7+ Theme Selection &rarr; AI Generation).
   - Strict zero-fabrication AI prompting ensuring no hallucinated credentials, dates, or metrics.
2. **Manual Portfolio Builder**:
   - Granular multi-section builder for Personal Info, Experience, Education, Skills, and Projects with live preview.
   - Dynamic adding, editing, deleting, and reordering.
3. **ATS-Friendly Resume Maker**:
   - Dual-pane layout: live form editor on the left and real-time document preview on the right.
   - 1-click export to **PDF** (print engine) and **Microsoft Word (.docx)**.
   - Clean single-column layout optimized for parsing by Applicant Tracking Systems.
4. **ATS Resume Scanner & Auditor**:
   - Audits resumes against target job titles and job descriptions.
   - Computes ATS match score (0–100), Keyword Match %, Skills Match %, and Formatting score.
   - Identifies matched and missing high-impact keywords.
   - **"Optimize My Resume"** action generates improved summary and bullet points based strictly on verified source facts.
5. **Portfolio Preview & Export Engine**:
   - Interactive live preview with simulated device switcher (Desktop, Tablet, Mobile).
   - Real-time **Quick Edit Modal** that modifies data instantly without re-prompting the AI model.
   - Live **Theme Switcher** supporting 8 custom dark futuristic & light themes.
   - **Download Standalone HTML5** (clean, zero backend tokens, responsive, self-contained).
   - **Download ZIP** containing `index.html` and documentation ready for GitHub Pages, Netlify, or Vercel.
   - Cloud database persistence to SQLite / PostgreSQL.

---

## 🛠️ Technology Architecture

```
PortfolioForge/
├── frontend/                     # React 18 + Vite + Tailwind CSS + React Router + Axios
│   ├── src/
│   │   ├── components/           # Reusable UI components (Navbar, Footer, Gauges, Modals)
│   │   ├── context/              # Global state (PortfolioContext, ToastContext)
│   │   ├── layouts/              # MainLayout with glow effects and toast notifications
│   │   ├── pages/                # Home, AIPortfolio, ManualPortfolio, ResumeBuilder, ATSChecker, Preview
│   │   ├── services/             # Centralized Axios client & API services
│   │   ├── styles/               # Tailwind config, custom animations, 8 portfolio themes
│   │   └── utils/                # HTML generator, ZIP packager, DOCX exporter
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                      # Python 3.10+ FastAPI + SQLAlchemy + OpenAI SDK
│   ├── app/
│   │   ├── models/               # SQLAlchemy models (User, Portfolio, Resume, ATSAnalysis)
│   │   ├── routes/               # API endpoints (/health, /ai, /resume, /ats, /portfolio)
│   │   ├── schemas/              # Pydantic v2 schemas for strict request/response validation
│   │   ├── services/             # OpenAI service, Resume parser (PDF/DOCX/TXT), DOCX generator
│   │   ├── utils/                # Security validators, file cleanup, custom exceptions
│   │   ├── config.py             # Environment configuration (pydantic-settings)
│   │   ├── database.py           # Database engine & session dependency
│   │   └── main.py               # FastAPI entrypoint, CORS, global exception handlers
│   ├── .env.example
│   ├── requirements.txt
│   └── portfolioforge.db        # SQLite database (auto-generated)
│
├── .gitignore                    # Prevents leaking .env, .db, node_modules, and cache
└── README.md
```

---

## 🔒 Security & AI Rules

- **Zero Client-Side Credentials**: No OpenAI or OpenRouter keys exist anywhere in frontend code, HTML, or JavaScript bundles.
- **Environment Isolation**: The backend securely loads `OPENAI_API_KEY` from `backend/.env`.
- **Anti-Hallucination Policy**: Prompts strictly instruct the model to return empty strings/arrays for any missing fields and never invent fake employers, degrees, metrics, or phone numbers.
- **File Upload Protection**: Validates MIME types, extensions (`.pdf`, `.docx`, `.txt`), limits file size to 10MB, and cleans temporary files.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js** (v18+ recommended) & **npm**
- **Python** (v3.10+ recommended) & **pip**

---

### 1. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create and activate a Python virtual environment (optional but recommended)
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create your .env file
cp .env.example .env
```

Edit `backend/.env`:
```env
OPENAI_API_KEY=sk-your-actual-openai-key-here
OPENAI_MODEL=gpt-4o-mini
DATABASE_URL=sqlite:///./portfolioforge.db
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
MAX_UPLOAD_SIZE_MB=10
```

Start the FastAPI backend server:
```bash
uvicorn app.main:app --reload --port 8000
```
API Documentation will be available at: **[http://localhost:8000/docs](http://localhost:8000/docs)**.

---

### 2. Frontend Setup

```bash
# Navigate to the frontend directory
cd ../frontend

# Install dependencies
npm install

# Create frontend .env file
cp .env.example .env
```

Ensure `frontend/.env` contains:
```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the Vite development server:
```bash
npm run dev
```
Open your browser at: **[http://localhost:5173](http://localhost:5173)**.

---

## 📡 API Endpoint Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health status & metadata |
| `POST` | `/api/ai/generate-portfolio` | Generates structured portfolio JSON from profile & resume |
| `POST` | `/api/resume/parse` | Multipart upload parsing for PDF, DOCX, and TXT files |
| `POST` | `/api/resume/export-docx` | Generates downloadable ATS-formatted `.docx` document |
| `POST` | `/api/ats/analyze` | Evaluates resume against target job description for ATS score |
| `POST` | `/api/ats/optimize` | Generates fact-based optimized resume draft |
| `POST` | `/api/portfolio` | Saves portfolio to database |
| `GET` | `/api/portfolio/{id}` | Retrieves saved portfolio by ID |
| `PUT` | `/api/portfolio/{id}` | Updates saved portfolio |
| `DELETE`| `/api/portfolio/{id}` | Deletes saved portfolio |
| `POST` | `/api/resume` | Saves resume to database |
| `GET` | `/api/resume/{id}` | Retrieves saved resume by ID |

---

## 🎨 Supported Portfolio Themes

1. **Midnight**: Sleek dark violet & indigo aesthetic (`#6366F1`)
2. **Ember**: Energetic sunset orange & warm amber (`#F97316`)
3. **Forest**: Emerald & deep botanical greens (`#10B981`)
4. **Ocean**: Abyss cyan & electric azure (`#06B6D4`)
5. **Rose**: Neon rose & ruby twilight (`#F43F5E`)
6. **Minimal**: Crisp editorial light mode (`#18181B`)
7. **Monolith**: Stealth obsidian dark with silver accents (`#D4D4D8`)
8. **Cyberpunk**: High-voltage amber & ultraviolet glow (`#F59E0B`)

---

## 🚢 Production Deployment

### Frontend (Static Web Hosting)
Build the production bundle:
```bash
cd frontend
npm run build
```
Deploy the generated `dist/` directory to **Vercel**, **Netlify**, or **Cloudflare Pages**. Set environment variable: `VITE_API_BASE_URL=https://api.yourdomain.com`.

### Backend (Container / Cloud Server)
Run with `uvicorn` or `gunicorn` behind Nginx/Caddy on **AWS EC2**, **Render**, **Railway**, or **Fly.io**.
Switching to PostgreSQL requires only updating `DATABASE_URL` in `.env`:
```env
DATABASE_URL=postgresql://user:password@hostname:5432/portfolioforge
```

---

## 📄 License
This project is licensed under the MIT License.
