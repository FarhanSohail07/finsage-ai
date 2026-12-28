# FinSage AI — Autonomous Multi-Agent Financial Intelligence and Risk Analysis Platform

**Current Milestone:** Phase 1 — Financial Document Intelligence

FinSage AI is a lightweight, CPU-compatible financial intelligence platform designed to run locally on Windows laptops (16 GB RAM, no dedicated GPU required).

---

## Phase 1 Implemented Features

- **PDF Document Upload:** Upload annual reports, 10-K/10-Q filings, and financial statements via the web UI or REST API.
- **Page-by-Page Text Extraction:** Extracts and normalizes text per page using `pypdf` and stores pages in SQLite.
- **Financial Metric Extraction:** Deterministically extracts and normalizes (to USD Millions) key metrics with page references, raw evidence snippets, and confidence scores:
  - Total Revenue
  - Total Expenses
  - Net Income
  - Total Assets
  - Total Liabilities
  - Operating Cash Flow
- **Section Identification:** Automatically detects major report sections (Overview, Risk Factors, MD&A, Income Statement, Balance Sheet, Cash Flow Statement, Notes).
- **Deterministic Extractive Summaries:** Generates structured, evidence-backed summaries clearly labeled as deterministic Phase 1 extraction (no LLM fabrication).
- **Bundled Sample Annual Reports:** Automatically seeds 3 multi-page sample annual reports (`APEX`, `VRTX`, `NVGD`) on first startup for immediate demonstration.
- **Dark Navy & Blue Dashboard:** Built with React, TypeScript, Tailwind CSS, and Recharts across 5 views:
  1. Overview Dashboard
  2. Document Upload
  3. Document Analysis
  4. Extracted Financial Metrics
  5. Document History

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
│   │   └── main.py        # FastAPI entrypoint & lifespan seeding
│   ├── data/              # SQLite DB, uploaded PDFs, sample PDFs
│   └── tests/             # Pytest test suite
├── frontend/              # React + TypeScript + Vite + Tailwind CSS + Recharts
├── requirements.txt
├── .env.example
└── README.md
```

---

## Windows Installation & Launch Instructions

### Option A: Desktop Application (Recommended)

1. Install Python dependencies and build the frontend once:
   ```powershell
   pip install -r requirements.txt
   cd frontend
   npm install
   npm run build
   cd ..
   ```
2. Launch the native desktop window:
   - Double-click **`Launch_FinSage_AI.bat`**, or run:
     ```powershell
     python desktop_app.py
     ```
3. *(Optional)* Create a **FinSage AI** shortcut on your Windows Desktop:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\Create_Desktop_Shortcut.ps1
   ```

### Option B: Developer Mode (Two Terminals)

### 1. Prerequisites
- Python 3.11+ (`python --version`)
- Node.js 20+ & npm (`node --version`, `npm --version`)

### 2. Backend Setup
Open PowerShell in the project root (`d:\Gen AI project (FinSage AI)`):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Start the FastAPI backend:

```powershell
cd backend
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at `http://127.0.0.1:8000` (interactive docs at `http://127.0.0.1:8000/docs`).

### 3. Frontend Setup
Open a second PowerShell terminal in `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Tests

From the project root:

```powershell
python -m pytest backend/tests/test_phase1.py -v
```

---

## Demonstration Workflow (Phase 1)

1. Launch backend and frontend, then open `http://localhost:5173`.
2. **Overview:** View KPI cards, Revenue/Net Income/Cash Flow bar charts, and Assets vs. Liabilities for the 3 seeded sample annual reports.
3. **Document Upload:** Upload a custom financial PDF (or click *Ensure Sample Reports Loaded*).
4. **Document Analysis:** Inspect the deterministic summary, click any detected section to jump to its page, and read the extracted page text.
5. **Extracted Metrics:** Review each extracted metric card, confidence score, page reference, and matched evidence snippet.
6. **Document History:** Search, download original PDFs, or delete uploaded documents.
