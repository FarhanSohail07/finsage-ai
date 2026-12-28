from app.services.metric_extractor import ExtractedMetric
from app.services.pdf_extractor import ExtractedPage, ExtractedSection


def generate_deterministic_summary(
    company_name: str | None,
    ticker: str | None,
    fiscal_year: str | None,
    pages: list[ExtractedPage],
    sections: list[ExtractedSection],
    metrics: list[ExtractedMetric],
) -> str:
    """
    Generate a transparent, deterministic extractive summary for Phase 1
    (no LLM inference). Every figure cited comes directly from extracted metrics.
    """
    header_parts = [company_name or "Uploaded Financial Document"]
    if ticker:
        header_parts.append(f"({ticker})")
    if fiscal_year:
        header_parts.append(f"— {fiscal_year}")

    lines: list[str] = [
        f"Document Summary: {' '.join(header_parts)}",
        f"Pages Analyzed: {len(pages)} | Identified Sections: {len(sections)}",
        "",
    ]

    found_metrics = [m for m in metrics if m.value is not None]
    if found_metrics:
        lines.append("Key Extracted Financial Metrics (USD Millions):")
        for m in found_metrics:
            page_ref = f" (p. {m.page_number})" if m.page_number else ""
            lines.append(f"- {m.metric_label}: ${m.value:,.2f}M{page_ref}")
    else:
        lines.append("Key Extracted Financial Metrics: No standardized financial metrics were matched automatically.")

    if sections:
        lines.append("")
        lines.append("Detected Document Sections:")
        for sec in sections[:6]:
            lines.append(f"- {sec.title} (Page {sec.page_start})")

    # Include first meaningful paragraph from page 1 or 2 as extractive context
    for page in pages[:2]:
        paragraphs = [p.strip() for p in page.text.split("\n") if len(p.strip()) > 80]
        if paragraphs:
            lines.append("")
            lines.append(f"Extractive Highlight (Page {page.page_number}):")
            lines.append(paragraphs[0][:400] + ("..." if len(paragraphs[0]) > 400 else ""))
            break

    lines.append("")
    lines.append("[Note: Generated via deterministic rule-based extraction in Phase 1. Local LLM narrative synthesis will be added in Phase 2.]")
    return "\n".join(lines)
