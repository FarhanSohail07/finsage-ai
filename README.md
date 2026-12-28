# FinSage AI — Autonomous Multi-Agent Financial Intelligence and Risk Analysis Platform

**Current Milestone:** Phase 1 — Financial Document Intelligence

FinSage AI is a lightweight, CPU-compatible financial intelligence platform designed to run natively on Windows laptops (16 GB RAM, no dedicated GPU required) and standalone on Android devices.

---

## Phase 1 Implemented Features

- **PDF Document Upload:** Upload annual reports, 10-K/10-Q filings, and financial statements via the UI or REST API.
- **Page-by-Page Text Extraction:** Extracts and normalizes text per page (`pypdf` on desktop, `PDF.js` on mobile) and stores results locally (`SQLite` on desktop, `IndexedDB` on phone).
- **Financial Metric Extraction:** Deterministically extracts and normalizes (to USD Millions) key metrics with page references, raw evidence snippets, and confidence scores:
  - Total Revenue
  - Total Expenses
  - Net Income
  - Total Assets
  - Total Liabilities
  - Operating Cash Flow
- **Section Identification:** Automatically detects major report sections (Overview, Risk Factors, MD&A, Income Statement, Balance Sheet, Cash Flow Statement, Notes).
- **Deterministic Extractive Summaries:** Generates structured, evidence-backed summaries clearly labeled as deterministic Phase 1 extraction (no LLM fabrication).
- **Bundled Sample Annual Reports:** Seeds 3 sample annual reports (`APEX`, `VRTX`, `NVGD`) on first launch for immediate demonstration.
- **Editorial Deep Navy & Champagne Gold Dashboard:** Built with React, TypeScript, Tailwind CSS, and Recharts across 5 views (`Overview`, `Upload`, `Analysis`, `Metrics`, `History`).

---

## Architecture

```text
FinSage AI/
├── backend/
│   ├── app/
│   │   ├── api/           # FastAPI routes (documents, metrics, dashboard)
│   │   ├── core/          # Configuration & paths (.env support)
│   │   ├── db/            # SQLAlchemy models & SQLite session
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── services/      # PDF extraction, metric parser, summarizer, sample generator
│   │   └── main.py        # FastAPI entrypoint, sample seeding & SPA serving
│   ├── data/              # SQLite DB, uploaded PDFs, sample PDFs
│   └── tests/             # Pytest test suite
├── frontend/              # React + TypeScript + Vite + Tailwind CSS + Recharts + Capacitor Android
├── desktop_app.py         # Native Windows desktop window launcher (pywebview)
├── Create_Desktop_Shortcut.ps1
├── requirements.txt
├── .env.example
└── README.md
```

---

## Windows Desktop App Setup

1. Install Python & frontend dependencies and build the UI once:
   ```powershell
   pip install -r requirements.txt
   cd frontend
   npm install
   npm run build
   cd ..
   ```
2. Create the **FinSage AI** Windows Desktop shortcut:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\Create_Desktop_Shortcut.ps1
   ```
3. Double-click **FinSage AI** on your Desktop to launch the native desktop app (no console window).

---

## Standalone Android APK (Phone App)

FinSage AI includes a Capacitor Android project (`frontend/android/`) and an automated GitHub Actions build workflow (`.github/workflows/build-android-apk.yml`).

1. Push to `main` on GitHub (or run **Build FinSage AI Android APK** manually from the **Actions** tab).
2. Download the **`FinSage-AI-Android-APK`** artifact zip when the workflow finishes.
3. Extract `app-debug.apk`, transfer it to your Android phone, and tap to install. The app runs completely standalone on your phone using on-device PDF.js extraction and IndexedDB storage.

---

## Running Tests

From the project root:

```powershell
python -m pytest backend/tests/test_phase1.py -v
```
