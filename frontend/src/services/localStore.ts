import type { DashboardOverview, DocumentDetail, DocumentSummary } from '../types/financial';
import { extractPdfOnDevice } from './localExtractor';

const DB_NAME = 'finsage_ai_local';
const STORE_NAME = 'documents';
const DB_VERSION = 1;

const SAMPLE_DOCS: DocumentDetail[] = [
  {
    id: 101,
    filename: 'Apex_Cloud_Technologies_FY2024_Annual_Report.pdf',
    company_name: 'Apex Cloud Technologies Inc.',
    ticker: 'APEX',
    fiscal_year: 'FY2024',
    document_type: 'Sample Annual Report',
    file_size_bytes: 3480,
    page_count: 3,
    word_count: 321,
    summary:
      'Document Summary: Apex Cloud Technologies Inc. (APEX) — FY2024\nPages Analyzed: 3 | Identified Sections: 5\n\nKey Extracted Financial Metrics (USD Millions):\n- Total Revenue: $4,850.00M (p. 1)\n- Total Expenses: $3,910.00M (p. 3)\n- Net Income: $712.50M (p. 1)\n- Total Assets: $6,920.00M (p. 3)\n- Total Liabilities: $2,840.00M (p. 3)\n- Operating Cash Flow: $985.00M (p. 1)\n\n[Note: Bundled Phase 1 sample report running on-device.]',
    summary_method: 'Deterministic Extractive (Phase 1)',
    is_sample: true,
    status: 'processed',
    created_at: new Date().toISOString(),
    sections: [
      { id: 1011, title: 'ITEM 1. BUSINESS OVERVIEW & EXECUTIVE SUMMARY', section_type: 'overview', page_start: 1, excerpt: 'Apex Cloud Technologies Inc. is a leading enterprise cloud infrastructure and AI platform provider...' },
      { id: 1012, title: 'ITEM 1A. RISK FACTORS', section_type: 'risk_factors', page_start: 2, excerpt: '1. Cloud Infrastructure Competition: Intense pricing pressure from hyperscale cloud providers...' },
      { id: 1013, title: 'CONSOLIDATED STATEMENTS OF INCOME', section_type: 'income_statement', page_start: 3, excerpt: 'Total Revenue: $4,850.0 million | Total Expenses: $3,910.0 million | Net Income: $712.5 million' },
    ],
    metrics: [
      { id: 10101, metric_key: 'revenue', metric_label: 'Total Revenue', value: 4850, unit: 'USD Millions', raw_text: 'Total Revenue: $4,850.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10102, metric_key: 'expenses', metric_label: 'Total Expenses', value: 3910, unit: 'USD Millions', raw_text: 'Total Expenses: $3,910.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10103, metric_key: 'net_income', metric_label: 'Net Income', value: 712.5, unit: 'USD Millions', raw_text: 'Net Income: $712.5 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10104, metric_key: 'total_assets', metric_label: 'Total Assets', value: 6920, unit: 'USD Millions', raw_text: 'Total Assets: $6,920.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10105, metric_key: 'total_liabilities', metric_label: 'Total Liabilities', value: 2840, unit: 'USD Millions', raw_text: 'Total Liabilities: $2,840.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10106, metric_key: 'cash_flow', metric_label: 'Operating Cash Flow', value: 985, unit: 'USD Millions', raw_text: 'Operating Cash Flow: $985.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
    ],
    pages: [
      { id: 101001, page_number: 1, char_count: 680, text_content: 'APEX CLOUD TECHNOLOGIES INC. (APEX)\nANNUAL REPORT FY2024\nTotal Revenue: $4,850.0 million\nNet Income: $712.5 million\nOperating Cash Flow: $985.0 million' },
      { id: 101002, page_number: 2, char_count: 520, text_content: 'ITEM 1A. RISK FACTORS\n1. Cloud Infrastructure Competition\n2. Data Center Energy & Capex Costs\n3. Cybersecurity & Regulatory Compliance' },
      { id: 101003, page_number: 3, char_count: 610, text_content: 'CONSOLIDATED STATEMENTS OF INCOME & BALANCE SHEETS\nTotal Expenses: $3,910.0 million\nTotal Assets: $6,920.0 million\nTotal Liabilities: $2,840.0 million' },
    ],
  },
  {
    id: 102,
    filename: 'Vertex_Retail_Corp_FY2024_Annual_Report.pdf',
    company_name: 'Vertex Retail Corp.',
    ticker: 'VRTX',
    fiscal_year: 'FY2024',
    document_type: 'Sample Annual Report',
    file_size_bytes: 2960,
    page_count: 3,
    word_count: 220,
    summary:
      'Document Summary: Vertex Retail Corp. (VRTX) — FY2024\nPages Analyzed: 3 | Identified Sections: 5\n\nKey Extracted Financial Metrics (USD Millions):\n- Total Revenue: $7,420.00M (p. 1)\n- Total Expenses: $7,105.00M (p. 1)\n- Net Income: $218.40M (p. 1)\n- Total Assets: $5,480.00M (p. 3)\n- Total Liabilities: $3,690.00M (p. 3)\n- Operating Cash Flow: $390.20M (p. 1)',
    summary_method: 'Deterministic Extractive (Phase 1)',
    is_sample: true,
    status: 'processed',
    created_at: new Date().toISOString(),
    sections: [
      { id: 1021, title: 'ITEM 1. COMPANY OVERVIEW', section_type: 'overview', page_start: 1, excerpt: 'Vertex Retail Corp. operates 640 omnichannel retail stores and a fast-growing e-commerce marketplace...' },
      { id: 1022, title: 'CONSOLIDATED BALANCE SHEETS', section_type: 'balance_sheet', page_start: 3, excerpt: 'Total Assets: $5,480.0 million | Total Liabilities: $3,690.0 million' },
    ],
    metrics: [
      { id: 10201, metric_key: 'revenue', metric_label: 'Total Revenue', value: 7420, unit: 'USD Millions', raw_text: 'Total Revenue: $7,420.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10202, metric_key: 'expenses', metric_label: 'Total Expenses', value: 7105, unit: 'USD Millions', raw_text: 'Total Expenses: $7,105.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10203, metric_key: 'net_income', metric_label: 'Net Income', value: 218.4, unit: 'USD Millions', raw_text: 'Net Income: $218.4 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10204, metric_key: 'total_assets', metric_label: 'Total Assets', value: 5480, unit: 'USD Millions', raw_text: 'Total Assets: $5,480.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10205, metric_key: 'total_liabilities', metric_label: 'Total Liabilities', value: 3690, unit: 'USD Millions', raw_text: 'Total Liabilities: $3,690.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10206, metric_key: 'cash_flow', metric_label: 'Operating Cash Flow', value: 390.2, unit: 'USD Millions', raw_text: 'Operating Cash Flow: $390.2 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
    ],
    pages: [
      { id: 102001, page_number: 1, char_count: 540, text_content: 'VERTEX RETAIL CORP. (VRTX)\nTotal Revenue: $7,420.0 million\nTotal Expenses: $7,105.0 million\nNet Income: $218.4 million\nOperating Cash Flow: $390.2 million' },
      { id: 102002, page_number: 2, char_count: 420, text_content: 'ITEM 1A. RISK FACTORS\nMargin Compression, Inventory & Supply Chain Risk, Debt Service Exposure' },
      { id: 102003, page_number: 3, char_count: 460, text_content: 'CONSOLIDATED BALANCE SHEETS\nTotal Assets: $5,480.0 million\nTotal Liabilities: $3,690.0 million' },
    ],
  },
  {
    id: 103,
    filename: 'NovaGrid_Energy_Systems_FY2024_Annual_Report.pdf',
    company_name: 'NovaGrid Energy Systems Inc.',
    ticker: 'NVGD',
    fiscal_year: 'FY2024',
    document_type: 'Sample Annual Report',
    file_size_bytes: 2760,
    page_count: 3,
    word_count: 174,
    summary:
      'Document Summary: NovaGrid Energy Systems Inc. (NVGD) — FY2024\nPages Analyzed: 3 | Identified Sections: 5\n\nKey Extracted Financial Metrics (USD Millions):\n- Total Revenue: $3,190.00M (p. 1)\n- Total Expenses: $2,680.00M (p. 1)\n- Net Income: $382.00M (p. 1)\n- Total Assets: $4,750.00M (p. 3)\n- Total Liabilities: $2,110.00M (p. 3)\n- Operating Cash Flow: $510.50M (p. 1)',
    summary_method: 'Deterministic Extractive (Phase 1)',
    is_sample: true,
    status: 'processed',
    created_at: new Date().toISOString(),
    sections: [
      { id: 1031, title: 'ITEM 1. EXECUTIVE SUMMARY', section_type: 'overview', page_start: 1, excerpt: 'NovaGrid Energy Systems designs utility-scale battery storage and smart grid management software...' },
      { id: 1032, title: 'CONSOLIDATED BALANCE SHEETS', section_type: 'balance_sheet', page_start: 3, excerpt: 'Total Assets: $4,750.0 million | Total Liabilities: $2,110.0 million' },
    ],
    metrics: [
      { id: 10301, metric_key: 'revenue', metric_label: 'Total Revenue', value: 3190, unit: 'USD Millions', raw_text: 'Total Revenue: $3,190.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10302, metric_key: 'expenses', metric_label: 'Total Expenses', value: 2680, unit: 'USD Millions', raw_text: 'Total Expenses: $2,680.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10303, metric_key: 'net_income', metric_label: 'Net Income', value: 382, unit: 'USD Millions', raw_text: 'Net Income: $382.0 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10304, metric_key: 'total_assets', metric_label: 'Total Assets', value: 4750, unit: 'USD Millions', raw_text: 'Total Assets: $4,750.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10305, metric_key: 'total_liabilities', metric_label: 'Total Liabilities', value: 2110, unit: 'USD Millions', raw_text: 'Total Liabilities: $2,110.0 million', page_number: 3, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
      { id: 10306, metric_key: 'cash_flow', metric_label: 'Operating Cash Flow', value: 510.5, unit: 'USD Millions', raw_text: 'Operating Cash Flow: $510.5 million', page_number: 1, confidence: 0.98, extraction_method: 'Deterministic Regex Pattern' },
    ],
    pages: [
      { id: 103001, page_number: 1, char_count: 480, text_content: 'NOVAGRID ENERGY SYSTEMS INC. (NVGD)\nTotal Revenue: $3,190.0 million\nTotal Expenses: $2,680.0 million\nNet Income: $382.0 million\nOperating Cash Flow: $510.5 million' },
      { id: 103002, page_number: 2, char_count: 390, text_content: 'ITEM 1A. RISK FACTORS\nRaw Material Volatility, Regulatory & Interconnection Delays' },
      { id: 103003, page_number: 3, char_count: 420, text_content: 'CONSOLIDATED BALANCE SHEETS\nTotal Assets: $4,750.0 million\nTotal Liabilities: $2,110.0 million' },
    ],
  },
];

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getAllLocalDocs(): Promise<DocumentDetail[]> {
  const db = await openDb();
  const docs: DocumentDetail[] = await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result as DocumentDetail[]);
    req.onerror = () => reject(req.error);
  });
  if (docs.length === 0) {
    await seedLocalSamples();
    return SAMPLE_DOCS;
  }
  return docs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function seedLocalSamples(): Promise<DocumentSummary[]> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    for (const sample of SAMPLE_DOCS) {
      store.put(sample);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return getAllLocalDocs();
}

export async function getLocalOverview(): Promise<DashboardOverview> {
  const docs = await getAllLocalDocs();
  return {
    total_documents: docs.length,
    total_pages: docs.reduce((s, d) => s + d.page_count, 0),
    total_metrics_extracted: docs.reduce((s, d) => s + d.metrics.filter((m) => m.value !== null).length, 0),
    companies_covered: Array.from(new Set(docs.map((d) => d.company_name).filter(Boolean) as string[])),
    documents: docs,
    metrics_comparison: docs.map((d) => {
      const m = Object.fromEntries(d.metrics.map((x) => [x.metric_key, x.value]));
      return {
        document_id: d.id,
        company_name: d.company_name || d.filename,
        ticker: d.ticker || 'N/A',
        fiscal_year: d.fiscal_year || 'N/A',
        revenue: m.revenue ?? null,
        expenses: m.expenses ?? null,
        net_income: m.net_income ?? null,
        total_assets: m.total_assets ?? null,
        total_liabilities: m.total_liabilities ?? null,
        cash_flow: m.cash_flow ?? null,
      };
    }),
    processing_mode: 'On-Device Standalone Mode (PDF.js + IndexedDB)',
  };
}

export async function getLocalDocumentDetail(id: number): Promise<DocumentDetail> {
  const docs = await getAllLocalDocs();
  const found = docs.find((d) => d.id === id);
  if (!found) throw new Error('Document not found in on-device storage.');
  return found;
}

export async function uploadLocalDocument(formData: FormData): Promise<DocumentDetail> {
  const file = formData.get('file');
  if (!(file instanceof File)) throw new Error('No PDF file provided.');
  const id = Date.now();
  const extracted = await extractPdfOnDevice(file, id);
  const companyOverride = (formData.get('company_name') as string | null)?.trim();
  const tickerOverride = (formData.get('ticker') as string | null)?.trim();
  const fyOverride = (formData.get('fiscal_year') as string | null)?.trim();
  const docType = (formData.get('document_type') as string | null)?.trim() || 'Annual Report';

  const doc: DocumentDetail = {
    id,
    filename: file.name,
    company_name: companyOverride || extracted.companyName,
    ticker: tickerOverride || extracted.ticker,
    fiscal_year: fyOverride || extracted.fiscalYear,
    document_type: docType,
    file_size_bytes: file.size,
    page_count: extracted.pages.length,
    word_count: extracted.wordCount,
    summary: extracted.summary,
    summary_method: 'On-Device Deterministic (PDF.js)',
    is_sample: false,
    status: 'processed',
    created_at: new Date().toISOString(),
    metrics: extracted.metrics,
    sections: extracted.sections,
    pages: extracted.pages,
  };

  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(doc);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return doc;
}

export async function deleteLocalDocument(id: number): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
