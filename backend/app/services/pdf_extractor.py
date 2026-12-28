import re
from dataclasses import dataclass
from pathlib import Path
from pypdf import PdfReader


@dataclass
class ExtractedPage:
    page_number: int
    text: str
    char_count: int


@dataclass
class ExtractedSection:
    title: str
    section_type: str
    page_start: int
    excerpt: str


@dataclass
class PDFExtractionResult:
    pages: list[ExtractedPage]
    sections: list[ExtractedSection]
    word_count: int
    company_name: str | None
    ticker: str | None
    fiscal_year: str | None


SECTION_PATTERNS: list[tuple[str, str, re.Pattern[str]]] = [
    (
        "Executive Summary / Overview",
        "overview",
        re.compile(r"(?im)^\s*(?:item\s*1\b|executive\s+summary|company\s+overview|business\s+overview|financial\s+highlights)\b.*$"),
    ),
    (
        "Risk Factors",
        "risk_factors",
        re.compile(r"(?im)^\s*(?:item\s*1a\b|risk\s+factors|principal\s+risks|key\s+risks)\b.*$"),
    ),
    (
        "Management Discussion & Analysis (MD&A)",
        "mda",
        re.compile(r"(?im)^\s*(?:item\s*7\b|management['’]?s\s+discussion\s+and\s+analysis|md&a|operating\s+and\s+financial\s+review)\b.*$"),
    ),
    (
        "Income Statement / Operations",
        "income_statement",
        re.compile(r"(?im)^\s*(?:consolidated\s+statements?\s+of\s+(?:income|operations|earnings)|income\s+statement|statement\s+of\s+profit\s+or\s+loss)\b.*$"),
    ),
    (
        "Balance Sheet / Financial Position",
        "balance_sheet",
        re.compile(r"(?im)^\s*(?:consolidated\s+balance\s+sheets?|balance\s+sheet|statement\s+of\s+financial\s+position)\b.*$"),
    ),
    (
        "Cash Flow Statement",
        "cash_flow",
        re.compile(r"(?im)^\s*(?:consolidated\s+statements?\s+of\s+cash\s+flows?|cash\s+flow\s+statement)\b.*$"),
    ),
    (
        "Notes to Financial Statements",
        "notes",
        re.compile(r"(?im)^\s*(?:notes\s+to\s+(?:the\s+)?(?:consolidated\s+)?financial\s+statements)\b.*$"),
    ),
]


def _clean_text(text: str) -> str:
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in text.splitlines()]
    cleaned = "\n".join(line for line in lines if line)
    return cleaned.strip()


def _infer_metadata(full_text: str, filename: str) -> tuple[str | None, str | None, str | None]:
    head = full_text[:3000]

    ticker_match = re.search(r"\b(?:Ticker|NYSE|NASDAQ|Symbol)\s*[:\-]\s*([A-Z]{2,5})\b", head)
    if not ticker_match:
        ticker_match = re.search(r"\(([A-Z]{2,5})\)", head)
    ticker = ticker_match.group(1) if ticker_match else None

    fy_match = re.search(r"\b(?:FY|Fiscal\s+Year|For\s+the\s+Year\s+Ended[^0-9]{0,30})(20[12][0-9])\b", head, re.IGNORECASE)
    if not fy_match:
        fy_match = re.search(r"\b(20[12][0-9])\b", filename)
    fiscal_year = f"FY{fy_match.group(1)}" if fy_match else None

    company_match = re.search(
        r"(?im)^\s*([A-Z][A-Za-z0-9&.,' \-]{2,60}(?:Inc\.|Corp\.|Corporation|Ltd\.|LLC|PLC|Systems|Technologies|Holdings|Group))\b",
        head,
    )
    if company_match:
        company_name = company_match.group(1).strip()
    else:
        stem = Path(filename).stem.replace("_", " ").replace("-", " ")
        company_name = re.sub(r"\b(annual|report|10k|10-k|fy\d{4}|\d{4})\b", "", stem, flags=re.IGNORECASE).strip()
        company_name = company_name.title() if company_name else Path(filename).stem

    return company_name, ticker, fiscal_year


def extract_pdf(file_path: Path, original_filename: str | None = None) -> PDFExtractionResult:
    reader = PdfReader(str(file_path))
    pages: list[ExtractedPage] = []
    sections: list[ExtractedSection] = []
    seen_section_types: set[str] = set()
    total_words = 0

    for idx, page in enumerate(reader.pages, start=1):
        raw_text = page.extract_text() or ""
        cleaned = _clean_text(raw_text)
        total_words += len(cleaned.split())
        pages.append(ExtractedPage(page_number=idx, text=cleaned, char_count=len(cleaned)))

        for default_title, sec_type, pattern in SECTION_PATTERNS:
            if sec_type in seen_section_types:
                continue
            match = pattern.search(cleaned)
            if match:
                seen_section_types.add(sec_type)
                start_pos = match.start()
                excerpt_raw = cleaned[start_pos : start_pos + 320].replace("\n", " ")
                matched_heading = match.group(0).strip()[:120]
                sections.append(
                    ExtractedSection(
                        title=matched_heading or default_title,
                        section_type=sec_type,
                        page_start=idx,
                        excerpt=excerpt_raw + ("..." if len(cleaned) - start_pos > 320 else ""),
                    )
                )

    full_text = "\n".join(p.text for p in pages)
    company_name, ticker, fiscal_year = _infer_metadata(full_text, original_filename or file_path.name)

    return PDFExtractionResult(
        pages=pages,
        sections=sections,
        word_count=total_words,
        company_name=company_name,
        ticker=ticker,
        fiscal_year=fiscal_year,
    )
