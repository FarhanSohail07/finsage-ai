from pathlib import Path
from sqlalchemy.orm import Session

from app.db.models import Document, DocumentPage, DocumentSection, FinancialMetric
from app.services.metric_extractor import extract_financial_metrics
from app.services.pdf_extractor import extract_pdf
from app.services.sample_generator import SAMPLE_REPORTS, ensure_sample_pdfs
from app.services.summarizer import generate_deterministic_summary


def ingest_pdf_document(
    db: Session,
    file_path: Path,
    original_filename: str,
    company_name_override: str | None = None,
    ticker_override: str | None = None,
    fiscal_year_override: str | None = None,
    document_type: str = "Annual Report",
    is_sample: bool = False,
) -> Document:
    extraction = extract_pdf(file_path, original_filename=original_filename)
    metrics = extract_financial_metrics(extraction.pages)

    company_name = company_name_override or extraction.company_name
    ticker = ticker_override or extraction.ticker
    fiscal_year = fiscal_year_override or extraction.fiscal_year

    summary = generate_deterministic_summary(
        company_name=company_name,
        ticker=ticker,
        fiscal_year=fiscal_year,
        pages=extraction.pages,
        sections=extraction.sections,
        metrics=metrics,
    )

    doc = Document(
        filename=original_filename,
        stored_path=str(file_path),
        company_name=company_name,
        ticker=ticker,
        fiscal_year=fiscal_year,
        document_type=document_type,
        file_size_bytes=file_path.stat().st_size if file_path.exists() else 0,
        page_count=len(extraction.pages),
        word_count=extraction.word_count,
        summary=summary,
        summary_method="Deterministic Extractive (Phase 1)",
        is_sample=is_sample,
        status="processed",
    )
    db.add(doc)
    db.flush()

    for page in extraction.pages:
        db.add(
            DocumentPage(
                document_id=doc.id,
                page_number=page.page_number,
                text_content=page.text,
                char_count=page.char_count,
            )
        )

    for sec in extraction.sections:
        db.add(
            DocumentSection(
                document_id=doc.id,
                title=sec.title,
                section_type=sec.section_type,
                page_start=sec.page_start,
                excerpt=sec.excerpt,
            )
        )

    for m in metrics:
        db.add(
            FinancialMetric(
                document_id=doc.id,
                metric_key=m.metric_key,
                metric_label=m.metric_label,
                value=m.value,
                unit=m.unit,
                raw_text=m.raw_text,
                page_number=m.page_number,
                confidence=m.confidence,
                extraction_method=m.extraction_method,
            )
        )

    db.commit()
    db.refresh(doc)
    return doc


def seed_sample_documents(db: Session, sample_dir: Path) -> list[Document]:
    ensure_sample_pdfs(sample_dir)
    existing_filenames = {
        row[0] for row in db.query(Document.filename).filter(Document.is_sample.is_(True)).all()
    }
    created: list[Document] = []
    for report in SAMPLE_REPORTS:
        if report["filename"] in existing_filenames:
            continue
        pdf_path = sample_dir / report["filename"]
        doc = ingest_pdf_document(
            db=db,
            file_path=pdf_path,
            original_filename=report["filename"],
            company_name_override=report["company_name"],
            ticker_override=report["ticker"],
            fiscal_year_override=report["fiscal_year"],
            document_type="Sample Annual Report",
            is_sample=True,
        )
        created.append(doc)
    return created
