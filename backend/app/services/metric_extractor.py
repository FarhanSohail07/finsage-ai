import re
from dataclasses import dataclass
from app.services.pdf_extractor import ExtractedPage


@dataclass
class ExtractedMetric:
    metric_key: str
    metric_label: str
    value: float | None
    unit: str
    raw_text: str | None
    page_number: int | None
    confidence: float
    extraction_method: str = "Deterministic Regex Pattern"


METRIC_SPECS: list[tuple[str, str, list[str]]] = [
    (
        "revenue",
        "Total Revenue",
        [
            r"(?:total\s+)?(?:net\s+)?revenues?(?:\s+and\s+sales)?",
            r"total\s+net\s+sales",
            r"operating\s+revenues?",
        ],
    ),
    (
        "expenses",
        "Total Expenses",
        [
            r"total\s+(?:operating\s+)?expenses",
            r"total\s+costs?\s+and\s+expenses",
            r"operating\s+costs?\s+and\s+expenses",
        ],
    ),
    (
        "net_income",
        "Net Income",
        [
            r"net\s+income(?:\s*\(loss\))?",
            r"net\s+earnings",
            r"profit\s+for\s+the\s+year",
        ],
    ),
    (
        "total_assets",
        "Total Assets",
        [
            r"total\s+assets",
        ],
    ),
    (
        "total_liabilities",
        "Total Liabilities",
        [
            r"total\s+liabilities",
        ],
    ),
    (
        "cash_flow",
        "Operating Cash Flow",
        [
            r"(?:net\s+)?cash\s+(?:provided\s+by|from)\s+operating\s+activities",
            r"operating\s+cash\s+flow",
            r"free\s+cash\s+flow",
        ],
    ),
]


def _detect_page_scale(text: str) -> tuple[float, str]:
    lower = text.lower()
    if "in billions" in lower or "$ in billions" in lower:
        return 1000.0, "USD Millions (converted from Billions)"
    if "in thousands" in lower or "$ in thousands" in lower:
        return 0.001, "USD Millions (converted from Thousands)"
    return 1.0, "USD Millions"


def _parse_number_and_unit(num_str: str, suffix: str | None, page_scale: float) -> float | None:
    cleaned = num_str.strip().replace(",", "").replace("$", "")
    is_negative = False
    if cleaned.startswith("(") and cleaned.endswith(")"):
        is_negative = True
        cleaned = cleaned[1:-1]
    try:
        val = float(cleaned)
    except ValueError:
        return None
    if is_negative:
        val = -val

    suf = (suffix or "").strip().lower()
    if suf in {"b", "bn", "billion", "billions"}:
        val *= 1000.0
    elif suf in {"m", "mn", "million", "millions"}:
        val *= 1.0
    elif suf in {"k", "thousand", "thousands"}:
        val *= 0.001
    else:
        val *= page_scale

    return round(val, 2)


def extract_financial_metrics(pages: list[ExtractedPage]) -> list[ExtractedMetric]:
    results: list[ExtractedMetric] = []

    for metric_key, metric_label, label_patterns in METRIC_SPECS:
        best_match: ExtractedMetric | None = None
        combined_label = "|".join(label_patterns)
        pattern = re.compile(
            rf"(?im)\b({combined_label})\b[^\n\r\d\($\-]{{0,35}}(\(?\$?\s*[0-9]{{1,3}}(?:,[0-9]{{3}})*(?:\.[0-9]+)?|\(?\$?\s*[0-9]+(?:\.[0-9]+)?\)?)\s*(billion|billions|bn|million|millions|mn|thousand|thousands|b|m|k)?\b"
        )

        for page in pages:
            page_scale, _ = _detect_page_scale(page.text)
            for match in pattern.finditer(page.text):
                raw_num = match.group(2)
                suffix = match.group(3)
                value = _parse_number_and_unit(raw_num, suffix, page_scale)
                if value is None:
                    continue

                # Prefer explicit unit matches or financial statement pages
                confidence = 0.82
                if suffix:
                    confidence += 0.1
                if any(kw in page.text.lower() for kw in ("consolidated", "balance sheet", "income statement", "cash flows")):
                    confidence += 0.06
                confidence = min(round(confidence, 2), 0.98)

                snippet = match.group(0).strip()
                candidate = ExtractedMetric(
                    metric_key=metric_key,
                    metric_label=metric_label,
                    value=value,
                    unit="USD Millions",
                    raw_text=snippet[:240],
                    page_number=page.page_number,
                    confidence=confidence,
                )
                if best_match is None or candidate.confidence > best_match.confidence:
                    best_match = candidate

        if best_match is None:
            results.append(
                ExtractedMetric(
                    metric_key=metric_key,
                    metric_label=metric_label,
                    value=None,
                    unit="USD Millions",
                    raw_text=None,
                    page_number=None,
                    confidence=0.0,
                )
            )
        else:
            results.append(best_match)

    return results
