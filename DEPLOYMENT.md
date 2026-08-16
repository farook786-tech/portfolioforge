# 🚀 PortfolioForge — Production Deployment Guide

This guide provides step-by-step instructions to deploy **PortfolioForge** using **100% Free-Tier Compatible** cloud infrastructure:

- **Frontend**: [Vercel](https://vercel.com) or [Netlify](https://netlify.com)
- **Backend API**: [Render](https://render.com) or [Railway](https://railway.app)
- **Database**: [Neon](https://neon.tech) or [Supabase](https://supabase.com) (PostgreSQL Serverless Free Tier)

---

## 🏗️ Architecture Overview

```
[ User Browser ]
       │
       ▼
[ Frontend: Vercel / Netlify (React 18 + Vite) ]
       │  (VITE_API_BASE_URL)
       ▼
[ Backend: Render / Railway (FastAPI + Uvicorn) ]
   ├── In-Memory Rate Limiting (Per-IP Sliding Window)
   ├── OpenAI API (Server-Side Only, Zero Leaks)
   └── SQLAlchemy 2.0 Pool
          │
          ▼
   [ Database: Neon / Supabase (PostgreSQL 16) ]
```

---

## 🗄️ Step 1: Deploy Free PostgreSQL Database (Neon / Supabase)

### Option A: Neon.tech (Recommended — 30 seconds setup)
1. Go to [neon.tech](https://neon.tech) and create a free account.
2. Click **Create Project** &rarr; Name it `portfolioforge-db`.
3. Copy the provided connection string:
   ```
   postgresql://[user]:[password]@[endpoint].us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. Save this as your `DATABASE_URL`.

### Option B: Supabase
1. Go to [supabase.com](https://supabase.com) &rarr; **New Project**.
2. Go to **Settings** &rarr; **Database** &rarr; Copy the **URI connection string** (Transaction pooler or Session mode).

---

## ⚙️ Step 2: Deploy FastAPI Backend (Render)

1. Go to [render.com](https://render.com) &rarr; Click **New +** &rarr; **Web Service**.
2. Connect your GitHub repository.
3. Configure the service settings:
   - **Name**: `portfolioforge-api`
   - **Root Directory**: `backend`
   - **Runtime**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 2`
   - **Instance Type**: `Free`
4. Add the following **Environment Variables**:
   | Variable | Value | Description |
   | :--- | :--- | :--- |
   | `ENVIRONMENT` | `production` | Enables production settings |
   | `OPENAI_API_KEY` | `sk-proj-...` | Your secret OpenAI API key |
   | `OPENAI_MODEL` | `gpt-4o-mini` | Cost-efficient, high-speed model |
   | `DATABASE_URL` | `postgresql://...` | Neon/Supabase database URL from Step 1 |
   | `CORS_ORIGINS` | `https://your-frontend.vercel.app` | Comma-separated frontend domains |
   | `ENABLE_RATE_LIMITS` | `true` | Protects OpenAI budget |
   | `MAX_UPLOAD_SIZE_MB` | `10` | 10MB upload limit |
5. Click **Create Web Service**.
6. Once deployed, copy your backend URL: e.g., `https://portfolioforge-api.onrender.com`.
7. Test backend health in browser:
   `https://portfolioforge-api.onrender.com/api/health` &rarr; `{"status":"ok"}`

---

## 💻 Step 3: Deploy React Frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) &rarr; **Add New Project**.
2. Import your GitHub repository.
3. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add the following **Environment Variable**:
   | Variable | Value |
   | :--- | :--- |
   | `VITE_API_BASE_URL` | `https://portfolioforge-api.onrender.com` |
5. Click **Deploy**.
6. Once live, copy your production domain (e.g. `https://portfolioforge.vercel.app`).

---

## 🔄 Step 4: Finalize CORS

1. Go back to your **Render Backend Dashboard** &rarr; **Environment**.
2. Set `CORS_ORIGINS` to your exact Vercel frontend URL:
   ```env
   CORS_ORIGINS=https://portfolioforge.vercel.app
   ```
3. Save changes (Render will automatically redeploy with new CORS rules).

---

## 🛡️ Production Security & Budget Protection Features

1. **Per-IP Rate Limiting**:
   - Resume Parsing: `10 requests / min`
   - AI Portfolio Generation: `5 requests / min`
   - ATS Analysis: `10 requests / min`
   - ATS Optimization: `5 requests / min`
2. **Zero Client-Side Secrets**:
   - No OpenAI keys or database credentials are bundled in frontend JS.
3. **File Upload Hardening**:
   - Strictly `.pdf`, `.docx`, `.txt` allowed.
   - Max 10MB payload size enforced.
   - Filename sanitization against path traversal.
4. **Offline Export**:
   - Standalone HTML/ZIP downloads remain 100% decoupled from live servers.

---

## 📊 Free-Tier Limits & Capacity

| Resource | Free Tier Allowance | PortfolioForge Usage |
| :--- | :--- | :--- |
| **Vercel Frontend** | 100 GB bandwidth / month | Static HTML/JS (~500KB bundle) |
| **Render Backend** | 750 free instance hours / month | Sleeps after 15 mins inactivity (spins up in ~30s) |
| **Neon PostgreSQL** | 0.5 GB storage + auto-suspend | Millions of structured portfolio records |
| **OpenAI API** | Pay-as-you-go | ~$0.0005 per resume with `gpt-4o-mini` |
