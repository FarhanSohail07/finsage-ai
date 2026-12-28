import io
import sys
from pathlib import Path
from fastapi.testclient import TestClient
from fpdf import FPDF

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.main import app  # noqa: E402


def _make_sample_pdf_bytes() -> bytes:
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Helvetica", size=11)
    lines = [
        "ORION BIOTECH CORP. (ORBN)",
        "ANNUAL REPORT FY2024",
        "(in millions)",
        "ITEM 1. EXECUTIVE SUMMARY",
        "Orion Biotech Corp. develops diagnostic platforms.",
        "CONSOLIDATED STATEMENTS OF INCOME",
        "Total Revenue: $1,250.5 million",
        "Total Expenses: $940.0 million",
        "Net Income: $245.2 million",
        "CONSOLIDATED BALANCE SHEETS",
        "Total Assets: $2,100.0 million",
        "Total Liabilities: $820.0 million",
        "CONSOLIDATED STATEMENTS OF CASH FLOWS",
        "Operating Cash Flow: $310.4 million",
    ]
    for line in lines:
        pdf.set_x(pdf.l_margin)
        pdf.multi_cell(pdf.epw, 6, line)
    return bytes(pdf.output())


def test_health_and_seeded_samples():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["status"] == "ok"
        assert data["phase"] == 1

        overview = client.get("/api/v1/dashboard/overview")
        assert overview.status_code == 200
        ov = overview.json()
        assert ov["total_documents"] >= 3
        assert ov["total_metrics_extracted"] >= 15

        spa_root = client.get("/")
        assert spa_root.status_code == 200
        assert "FinSage AI" in spa_root.text


def test_upload_analyze_and_delete_pdf():
    pdf_bytes = _make_sample_pdf_bytes()
    with TestClient(app) as client:
        upload = client.post(
            "/api/v1/documents/upload",
            files={"file": ("Orion_Biotech_FY2024.pdf", io.BytesIO(pdf_bytes), "application/pdf")},
            data={"company_name": "Orion Biotech Corp.", "ticker": "ORBN", "fiscal_year": "FY2024"},
        )
        assert upload.status_code == 200, upload.text
        doc = upload.json()
        assert doc["company_name"] == "Orion Biotech Corp."
        assert doc["ticker"] == "ORBN"
        assert doc["page_count"] == 1
        assert len(doc["sections"]) >= 3

        metrics_by_key = {m["metric_key"]: m["value"] for m in doc["metrics"]}
        assert metrics_by_key["revenue"] == 1250.5
        assert metrics_by_key["expenses"] == 940.0
        assert metrics_by_key["net_income"] == 245.2
        assert metrics_by_key["total_assets"] == 2100.0
        assert metrics_by_key["total_liabilities"] == 820.0
        assert metrics_by_key["cash_flow"] == 310.4

        detail = client.get(f"/api/v1/documents/{doc['id']}")
        assert detail.status_code == 200
        assert len(detail.json()["pages"]) == 1

        deleted = client.delete(f"/api/v1/documents/{doc['id']}")
        assert deleted.status_code == 200
        assert deleted.json()["deleted"] is True
