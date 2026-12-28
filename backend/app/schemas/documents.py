from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class FinancialMetricOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    metric_key: str
    metric_label: str
    value: Optional[float] = None
    unit: str
    raw_text: Optional[str] = None
    page_number: Optional[int] = None
    confidence: float
    extraction_method: str


class DocumentSectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    section_type: str
    page_start: int
    excerpt: Optional[str] = None


class DocumentPageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    page_number: int
    text_content: str
    char_count: int


class DocumentSummaryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    filename: str
    company_name: Optional[str] = None
    ticker: Optional[str] = None
    fiscal_year: Optional[str] = None
    document_type: str
    file_size_bytes: int
    page_count: int
    word_count: int
    summary: Optional[str] = None
    summary_method: str
    is_sample: bool
    status: str
    created_at: datetime
    metrics: list[FinancialMetricOut] = []
    sections: list[DocumentSectionOut] = []


class DocumentDetailOut(DocumentSummaryOut):
    pages: list[DocumentPageOut] = []


class DashboardOverviewOut(BaseModel):
    total_documents: int
    total_pages: int
    total_metrics_extracted: int
    companies_covered: list[str]
    documents: list[DocumentSummaryOut]
    metrics_comparison: list[dict]
    processing_mode: str = "Deterministic Extraction (Phase 1 — No LLM Required)"


class HealthOut(BaseModel):
    status: str
    app_name: str
    version: str
    phase: int
    database: str
