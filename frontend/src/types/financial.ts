export interface FinancialMetric {
  id: number;
  metric_key: string;
  metric_label: string;
  value: number | null;
  unit: string;
  raw_text: string | null;
  page_number: number | null;
  confidence: number;
  extraction_method: string;
}

export interface DocumentSection {
  id: number;
  title: string;
  section_type: string;
  page_start: number;
  excerpt: string | null;
}

export interface DocumentPage {
  id: number;
  page_number: number;
  text_content: string;
  char_count: number;
}

export interface DocumentSummary {
  id: number;
  filename: string;
  company_name: string | null;
  ticker: string | null;
  fiscal_year: string | null;
  document_type: string;
  file_size_bytes: number;
  page_count: number;
  word_count: number;
  summary: string | null;
  summary_method: string;
  is_sample: boolean;
  status: string;
  created_at: string;
  metrics: FinancialMetric[];
  sections: DocumentSection[];
}

export interface DocumentDetail extends DocumentSummary {
  pages: DocumentPage[];
}

export interface CompanyMetricRow {
  document_id: number;
  company_name: string;
  ticker: string;
  fiscal_year: string;
  revenue: number | null;
  expenses: number | null;
  net_income: number | null;
  total_assets: number | null;
  total_liabilities: number | null;
  cash_flow: number | null;
}

export interface DashboardOverview {
  total_documents: number;
  total_pages: number;
  total_metrics_extracted: number;
  companies_covered: string[];
  documents: DocumentSummary[];
  metrics_comparison: CompanyMetricRow[];
  processing_mode: string;
}

export type NavTab = 'overview' | 'upload' | 'analysis' | 'metrics' | 'history';
