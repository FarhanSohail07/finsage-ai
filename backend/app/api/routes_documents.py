import shutil
import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session, joinedload

from app.core.config import SAMPLE_DIR, UPLOAD_DIR, settings
from app.db.database import get_db
from app.db.models import Document
from app.schemas.documents import DashboardOverviewOut, DocumentDetailOut, DocumentSummaryOut
from app.services.document_pipeline import ingest_pdf_document, seed_sample_documents

router = APIRouter(tags=["Documents & Financial Metrics"])


@router.get("/dashboard/overview", response_model=DashboardOverviewOut)
def get_dashboard_overview(db: Session = Depends(get_db)):
    docs = (
        db.query(Document)
        .options(joinedload(Document.metrics), joinedload(Document.sections))
        .order_by(Document.created_at.desc())
        .all()
    )

    total_pages = sum(d.page_count for d in docs)
    total_metrics = sum(1 for d in docs for m in d.metrics if m.value is not None)
    companies = sorted({d.company_name for d in docs if d.company_name})

    comparison_rows: list[dict] = []
    for d in docs:
        metric_map = {m.metric_key: m.value for m in d.metrics}
        comparison_rows.append(
            {
                "document_id": d.id,
                "company_name": d.company_name or d.filename,
                "ticker": d.ticker or "N/A",
                "fiscal_year": d.fiscal_year or "N/A",
                "revenue": metric_map.get("revenue"),
                "expenses": metric_map.get("expenses"),
                "net_income": metric_map.get("net_income"),
                "total_assets": metric_map.get("total_assets"),
                "total_liabilities": metric_map.get("total_liabilities"),
                "cash_flow": metric_map.get("cash_flow"),
            }
        )

    return DashboardOverviewOut(
        total_documents=len(docs),
        total_pages=total_pages,
        total_metrics_extracted=total_metrics,
        companies_covered=companies,
        documents=docs,
        metrics_comparison=comparison_rows,
    )


@router.get("/documents", response_model=list[DocumentSummaryOut])
def list_documents(db: Session = Depends(get_db)):
    return (
        db.query(Document)
        .options(joinedload(Document.metrics), joinedload(Document.sections))
        .order_by(Document.created_at.desc())
        .all()
    )


@router.post("/documents/upload", response_model=DocumentDetailOut)
async def upload_document(
    file: UploadFile = File(...),
    company_name: str | None = Form(default=None),
    ticker: str | None = Form(default=None),
    fiscal_year: str | None = Form(default=None),
    document_type: str = Form(default="Annual Report"),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    unique_name = f"{uuid.uuid4().hex[:10]}_{Path(file.filename).name}"
    dest_path = UPLOAD_DIR / unique_name

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit.")
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")

    dest_path.write_bytes(content)

    try:
        doc = ingest_pdf_document(
            db=db,
            file_path=dest_path,
            original_filename=Path(file.filename).name,
            company_name_override=company_name.strip() if company_name else None,
            ticker_override=ticker.strip().upper() if ticker else None,
            fiscal_year_override=fiscal_year.strip() if fiscal_year else None,
            document_type=document_type.strip() or "Annual Report",
            is_sample=False,
        )
    except Exception as exc:
        if dest_path.exists():
            dest_path.unlink(missing_ok=True)
        raise HTTPException(status_code=422, detail=f"Failed to parse PDF: {exc}") from exc

    return (
        db.query(Document)
        .options(
            joinedload(Document.metrics),
            joinedload(Document.sections),
            joinedload(Document.pages),
        )
        .filter(Document.id == doc.id)
        .first()
    )


@router.post("/documents/load-samples", response_model=list[DocumentSummaryOut])
def load_sample_documents(db: Session = Depends(get_db)):
    seed_sample_documents(db, SAMPLE_DIR)
    return (
        db.query(Document)
        .options(joinedload(Document.metrics), joinedload(Document.sections))
        .order_by(Document.created_at.desc())
        .all()
    )


@router.get("/documents/{document_id}", response_model=DocumentDetailOut)
def get_document_detail(document_id: int, db: Session = Depends(get_db)):
    doc = (
        db.query(Document)
        .options(
            joinedload(Document.metrics),
            joinedload(Document.sections),
            joinedload(Document.pages),
        )
        .filter(Document.id == document_id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    return doc


@router.get("/documents/{document_id}/download")
def download_document_pdf(document_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    path = Path(doc.stored_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Stored PDF file not found on disk.")
    return FileResponse(path=str(path), filename=doc.filename, media_type="application/pdf")


@router.delete("/documents/{document_id}")
def delete_document(document_id: int, db: Session = Depends(get_db)):
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    stored_path = Path(doc.stored_path)
    is_sample = doc.is_sample
    db.delete(doc)
    db.commit()

    if not is_sample and stored_path.exists():
        stored_path.unlink(missing_ok=True)
    return {"deleted": True, "document_id": document_id}
