from pathlib import Path
from fpdf import FPDF


SAMPLE_REPORTS = [
    {
        "filename": "Apex_Cloud_Technologies_FY2024_Annual_Report.pdf",
        "company_name": "Apex Cloud Technologies Inc.",
        "ticker": "APEX",
        "fiscal_year": "FY2024",
        "pages": [
            (
                "APEX CLOUD TECHNOLOGIES INC. (APEX)\n"
                "ANNUAL REPORT FOR FISCAL YEAR ENDED DECEMBER 31, 2024\n"
                "(Amounts in USD Millions, except per share data)\n\n"
                "ITEM 1. BUSINESS OVERVIEW & EXECUTIVE SUMMARY\n"
                "Apex Cloud Technologies Inc. is a leading enterprise cloud infrastructure and AI platform provider "
                "serving over 4,200 enterprise customers across North America and Europe. In FY2024, the company "
                "expanded its managed Kubernetes and vector data services, driving strong recurring subscription growth.\n\n"
                "Financial Highlights (in millions):\n"
                "Total Revenue: $4,850.0 million, representing a 16.4% increase year-over-year.\n"
                "Total Operating Expenses: $3,910.0 million, reflecting investments in R&D and data center capacity.\n"
                "Net Income: $712.5 million, up from $584.0 million in FY2023.\n"
                "Operating Cash Flow: $985.0 million, demonstrating strong cash conversion.\n"
            ),
            (
                "ITEM 1A. RISK FACTORS\n"
                "1. Cloud Infrastructure Competition: Intense pricing pressure from hyperscale cloud providers could "
                "compress gross margins in enterprise compute workloads.\n"
                "2. Data Center Energy & Capex Costs: Rising electricity tariffs and GPU/CPU hardware procurement "
                "costs may increase total operating expenses.\n"
                "3. Cybersecurity & Regulatory Compliance: Evolving data residency laws in the EU and US require "
                "continuous compliance investments.\n\n"
                "ITEM 7. MANAGEMENT'S DISCUSSION AND ANALYSIS (MD&A)\n"
                "During FY2024, subscription and support revenue accounted for 88% of total revenue. Gross margin "
                "improved by 140 basis points due to higher data center utilization. Management remains focused on "
                "maintaining disciplined debt levels while funding AI platform expansion through operating cash flow.\n"
            ),
            (
                "CONSOLIDATED STATEMENTS OF INCOME\n"
                "(in millions)\n"
                "Total Revenue: $4,850.0 million\n"
                "Cost of Revenue: $1,720.0 million\n"
                "Research and Development: $1,140.0 million\n"
                "Sales, General and Administrative: $1,050.0 million\n"
                "Total Expenses: $3,910.0 million\n"
                "Operating Income: $940.0 million\n"
                "Net Income: $712.5 million\n\n"
                "CONSOLIDATED BALANCE SHEETS\n"
                "(in millions)\n"
                "Cash and Cash Equivalents: $1,420.0 million\n"
                "Total Current Assets: $2,380.0 million\n"
                "Total Assets: $6,920.0 million\n"
                "Total Current Liabilities: $1,190.0 million\n"
                "Total Liabilities: $2,840.0 million\n"
                "Total Stockholders' Equity: $4,080.0 million\n\n"
                "CONSOLIDATED STATEMENTS OF CASH FLOWS\n"
                "(in millions)\n"
                "Net Cash Provided by Operating Activities: $985.0 million\n"
                "Capital Expenditures: $310.0 million\n"
                "Free Cash Flow: $675.0 million\n"
            ),
        ],
    },
    {
        "filename": "Vertex_Retail_Corp_FY2024_Annual_Report.pdf",
        "company_name": "Vertex Retail Corp.",
        "ticker": "VRTX",
        "fiscal_year": "FY2024",
        "pages": [
            (
                "VERTEX RETAIL CORP. (VRTX)\n"
                "ANNUAL REPORT FOR FISCAL YEAR ENDED JANUARY 31, 2025 (FY2024)\n"
                "(Amounts in USD Millions)\n\n"
                "ITEM 1. COMPANY OVERVIEW\n"
                "Vertex Retail Corp. operates 640 omnichannel retail stores and a fast-growing e-commerce marketplace "
                "across the United States. In FY2024, digital sales grew 11.2%, while physical store traffic faced "
                "macroeconomic headwinds and higher logistics costs.\n\n"
                "Key Results (in millions):\n"
                "Total Revenue: $7,420.0 million\n"
                "Total Expenses: $7,105.0 million\n"
                "Net Income: $218.4 million\n"
                "Operating Cash Flow: $390.2 million\n"
            ),
            (
                "ITEM 1A. RISK FACTORS\n"
                "1. Margin Compression: Promotional discounting and elevated freight expenses reduced net profit margin.\n"
                "2. Inventory & Supply Chain Risk: Seasonal demand shifts can lead to excess inventory markdowns.\n"
                "3. Debt Service Exposure: Variable-rate credit facilities expose the company to elevated interest rates.\n\n"
                "ITEM 7. MANAGEMENT'S DISCUSSION AND ANALYSIS (MD&A)\n"
                "Revenue grew modestly by 2.8% year-over-year, driven by e-commerce fulfillment. However, wage inflation "
                "and last-mile delivery costs pushed total expenses higher, resulting in a compressed net margin of 2.94%.\n"
            ),
            (
                "CONSOLIDATED STATEMENTS OF INCOME\n"
                "(in millions)\n"
                "Total Revenue: $7,420.0 million\n"
                "Total Expenses: $7,105.0 million\n"
                "Net Income: $218.4 million\n\n"
                "CONSOLIDATED BALANCE SHEETS\n"
                "(in millions)\n"
                "Total Current Assets: $2,150.0 million\n"
                "Total Assets: $5,480.0 million\n"
                "Total Current Liabilities: $1,840.0 million\n"
                "Total Liabilities: $3,690.0 million\n"
                "Total Stockholders' Equity: $1,790.0 million\n\n"
                "CONSOLIDATED STATEMENTS OF CASH FLOWS\n"
                "(in millions)\n"
                "Net Cash Provided by Operating Activities: $390.2 million\n"
            ),
        ],
    },
    {
        "filename": "NovaGrid_Energy_Systems_FY2024_Annual_Report.pdf",
        "company_name": "NovaGrid Energy Systems Inc.",
        "ticker": "NVGD",
        "fiscal_year": "FY2024",
        "pages": [
            (
                "NOVAGRID ENERGY SYSTEMS INC. (NVGD)\n"
                "ANNUAL REPORT FOR FISCAL YEAR ENDED DECEMBER 31, 2024\n"
                "(Amounts in USD Millions)\n\n"
                "ITEM 1. EXECUTIVE SUMMARY\n"
                "NovaGrid Energy Systems designs utility-scale battery storage and smart grid management software. "
                "Backed by multi-year utility contracts, NovaGrid delivered record project deployments in FY2024.\n\n"
                "Financial Summary (in millions):\n"
                "Total Revenue: $3,190.0 million\n"
                "Total Expenses: $2,680.0 million\n"
                "Net Income: $382.0 million\n"
                "Operating Cash Flow: $510.5 million\n"
            ),
            (
                "ITEM 1A. RISK FACTORS\n"
                "1. Raw Material Volatility: Lithium and power electronics component prices fluctuate significantly.\n"
                "2. Regulatory & Interconnection Delays: Utility grid interconnection queues may delay revenue recognition.\n\n"
                "ITEM 7. MANAGEMENT'S DISCUSSION AND ANALYSIS (MD&A)\n"
                "Backlog reached $5.4 billion at year-end. Gross margins expanded due to domestic manufacturing credits "
                "and higher-margin grid optimization software subscriptions.\n"
            ),
            (
                "CONSOLIDATED STATEMENTS OF INCOME\n"
                "(in millions)\n"
                "Total Revenue: $3,190.0 million\n"
                "Total Expenses: $2,680.0 million\n"
                "Net Income: $382.0 million\n\n"
                "CONSOLIDATED BALANCE SHEETS\n"
                "(in millions)\n"
                "Total Assets: $4,750.0 million\n"
                "Total Liabilities: $2,110.0 million\n"
                "Total Stockholders' Equity: $2,640.0 million\n\n"
                "CONSOLIDATED STATEMENTS OF CASH FLOWS\n"
                "(in millions)\n"
                "Net Cash Provided by Operating Activities: $510.5 million\n"
            ),
        ],
    },
]


def ensure_sample_pdfs(sample_dir: Path) -> list[Path]:
    sample_dir.mkdir(parents=True, exist_ok=True)
    generated_paths: list[Path] = []

    for report in SAMPLE_REPORTS:
        pdf_path = sample_dir / report["filename"]
        if not pdf_path.exists():
            pdf = FPDF()
            pdf.set_auto_page_break(auto=True, margin=15)
            for page_text in report["pages"]:
                pdf.add_page()
                pdf.set_font("Helvetica", size=11)
                for line in page_text.split("\n"):
                    pdf.set_x(pdf.l_margin)
                    if line.strip():
                        pdf.multi_cell(pdf.epw, 6, line)
                    else:
                        pdf.ln(4)
            pdf.output(str(pdf_path))
        generated_paths.append(pdf_path)

    return generated_paths
