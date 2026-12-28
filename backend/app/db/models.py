from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    stored_path = Column(String(512), nullable=False)
    company_name = Column(String(255), nullable=True, index=True)
    ticker = Column(String(32), nullable=True, index=True)
    fiscal_year = Column(String(32), nullable=True)
    document_type = Column(String(64), default="Annual Report")
    file_size_bytes = Column(Integer, default=0)
    page_count = Column(Integer, default=0)
    word_count = Column(Integer, default=0)
    summary = Column(Text, nullable=True)
    summary_method = Column(String(64), default="Deterministic Extractive (Phase 1)")
    is_sample = Column(Boolean, default=False)
    status = Column(String(32), default="processed")
    created_at = Column(DateTime(timezone=True), default=utc_now)

    pages = relationship("DocumentPage", back_populates="document", cascade="all, delete-orphan")
    metrics = relationship("FinancialMetric", back_populates="document", cascade="all, delete-orphan")
    sections = relationship("DocumentSection", back_populates="document", cascade="all, delete-orphan")


class DocumentPage(Base):
    __tablename__ = "document_pages"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    page_number = Column(Integer, nullable=False)
    text_content = Column(Text, nullable=False)
    char_count = Column(Integer, default=0)

    document = relationship("Document", back_populates="pages")


class FinancialMetric(Base):
    __tablename__ = "financial_metrics"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    metric_key = Column(String(64), nullable=False, index=True)  # revenue, expenses, net_income, total_assets, total_liabilities, cash_flow
    metric_label = Column(String(128), nullable=False)
    value = Column(Float, nullable=True)
    unit = Column(String(32), default="USD Millions")
    raw_text = Column(String(512), nullable=True)
    page_number = Column(Integer, nullable=True)
    confidence = Column(Float, default=0.0)
    extraction_method = Column(String(64), default="Deterministic Regex Pattern")

    document = relationship("Document", back_populates="metrics")


class DocumentSection(Base):
    __tablename__ = "document_sections"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    section_type = Column(String(64), nullable=False)
    page_start = Column(Integer, nullable=False)
    excerpt = Column(Text, nullable=True)

    document = relationship("Document", back_populates="sections")
