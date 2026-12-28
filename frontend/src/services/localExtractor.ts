import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { DocumentPage, DocumentSection, FinancialMetric } from '../types/financial';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

const SECTION_PATTERNS: Array<{ title: string; type: string; regex: RegExp }> = [
  {
    title: 'Executive Summary / Overview',
    type: 'overview',
    regex: /(?:item\s*1\b|executive\s+summary|company\s+overview|business\s+overview|financial\s+highlights)/i,
  },
  {
    title: 'Risk Factors',
    type: 'risk_factors',
    regex: /(?:item\s*1a\b|risk\s+factors|principal\s+risks|key\s+risks)/i,
  },
  {
    title: "Management's Discussion and Analysis (MD&A)",
    type: 'mda',
    regex: /(?:item\s*7\b|management['’]?s\s+discussion\s+and\s+analysis|md&a|operating\s+and\s+financial\s+review)/i,
  },
  {
    title: 'Consolidated Statements of Income',
    type: 'income_statement',
    regex: /(?:consolidated\s+statements?\s+of\s+(?:income|operations|earnings)|income\s+statement)/i,
  },
  {
    title: 'Consolidated Balance Sheets',
    type: 'balance_sheet',
    regex: /(?:consolidated\s+balance\s+sheets?|balance\s+sheet|statement\s+of\s+financial\s+position)/i,
  },
  {
    title: 'Consolidated Statements of Cash Flows',
    type: 'cash_flow',
    regex: /(?:consolidated\s+statements?\s+of\s+cash\s+flows?|cash\s+flow\s+statement)/i,
  },
];

const METRIC_SPECS: Array<{ key: string; label: string; patterns: string[] }> = [
  {
    key: 'revenue',
    label: 'Total Revenue',
    patterns: ['(?:total\\s+)?(?:net\\s+)?revenues?(?:\\s+and\\s+sales)?', 'total\\s+net\\s+sales', 'operating\\s+revenues?'],
  },
  {
    key: 'expenses',
    label: 'Total Expenses',
    patterns: ['total\\s+(?:operating\\s+)?expenses', 'total\\s+costs?\\s+and\\s+expenses'],
  },
  {
    key: 'net_income',
    label: 'Net Income',
    patterns: ['net\\s+income(?:\\s*\\(loss\\))?', 'net\\s+earnings'],
  },
  {
    key: 'total_assets',
    label: 'Total Assets',
    patterns: ['total\\s+assets'],
  },
  {
    key: 'total_liabilities',
    label: 'Total Liabilities',
    patterns: ['total\\s+liabilities'],
  },
  {
    key: 'cash_flow',
    label: 'Operating Cash Flow',
    patterns: ['(?:net\\s+)?cash\\s+(?:provided\\s+by|from)\\s+operating\\s+activities', 'operating\\s+cash\\s+flow'],
  },
];

function parseNumberWithScale(rawNum: string, suffix: string | undefined, pageScale: number): number | null {
  let cleaned = rawNum.replace(/[,$\s]/g, '');
  let neg = false;
  if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
    neg = true;
    cleaned = cleaned.slice(1, -1);
  }
  const num = Number.parseFloat(cleaned);
  if (Number.isNaN(num)) return null;
  let val = neg ? -num : num;
  const s = (suffix || '').toLowerCase();
  if (['b', 'bn', 'billion', 'billions'].includes(s)) val *= 1000;
  else if (['k', 'thousand', 'thousands'].includes(s)) val *= 0.001;
  else if (!['m', 'mn', 'million', 'millions'].includes(s)) val *= pageScale;
  return Math.round(val * 100) / 100;
}

export async function extractPdfOnDevice(
  file: File,
  baseId: number
): Promise<{
  pages: DocumentPage[];
  sections: DocumentSection[];
  metrics: FinancialMetric[];
  wordCount: number;
  summary: string;
  companyName: string;
  ticker: string | null;
  fiscalYear: string | null;
}> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

  const pages: DocumentPage[] = [];
  const sections: DocumentSection[] = [];
  const seenSections = new Set<string>();
  let wordCount = 0;

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    wordCount += text ? text.split(/\s+/).length : 0;
    pages.push({
      id: baseId * 1000 + i,
      page_number: i,
      text_content: text,
      char_count: text.length,
    });

    for (const spec of SECTION_PATTERNS) {
      if (seenSections.has(spec.type)) continue;
      const match = spec.regex.exec(text);
      if (match) {
        seenSections.add(spec.type);
        const start = match.index;
        sections.push({
          id: baseId * 100 + sections.length + 1,
          title: spec.title,
          section_type: spec.type,
          page_start: i,
          excerpt: text.slice(start, start + 260) + (text.length - start > 260 ? '...' : ''),
        });
      }
    }
  }

  const metrics: FinancialMetric[] = METRIC_SPECS.map((spec, idx) => {
    const regex = new RegExp(
      `\\b(${spec.patterns.join('|')})\\b[^\\d($\\-]{0,35}(\\(?\\$?\\s*[0-9]{1,3}(?:,[0-9]{3})*(?:\\.[0-9]+)?|\\(?\\$?\\s*[0-9]+(?:\\.[0-9]+)?\\)?)\\s*(billion|billions|bn|million|millions|mn|thousand|thousands|b|m|k)?\\b`,
      'i'
    );
    let best: FinancialMetric | null = null;
    for (const p of pages) {
      const lower = p.text_content.toLowerCase();
      const scale = lower.includes('in billions') ? 1000 : lower.includes('in thousands') ? 0.001 : 1;
      const m = regex.exec(p.text_content);
      if (!m) continue;
      const val = parseNumberWithScale(m[2], m[3], scale);
      if (val === null) continue;
      const conf = Math.min(0.98, (m[3] ? 0.92 : 0.82) + (lower.includes('consolidated') ? 0.05 : 0));
      if (!best || conf > best.confidence) {
        best = {
          id: baseId * 20 + idx + 1,
          metric_key: spec.key,
          metric_label: spec.label,
          value: val,
          unit: 'USD Millions',
          raw_text: m[0].slice(0, 220),
          page_number: p.page_number,
          confidence: Math.round(conf * 100) / 100,
          extraction_method: 'On-Device PDF.js Regex Pattern',
        };
      }
    }
    return (
      best ?? {
        id: baseId * 20 + idx + 1,
        metric_key: spec.key,
        metric_label: spec.label,
        value: null,
        unit: 'USD Millions',
        raw_text: null,
        page_number: null,
        confidence: 0,
        extraction_method: 'On-Device PDF.js Regex Pattern',
      }
    );
  });

  const head = pages.slice(0, 2).map((p) => p.text_content).join(' ');
  const tickerMatch = /\(([A-Z]{2,5})\)/.exec(head);
  const fyMatch = /(?:FY|20[12][0-9])/i.exec(head);
  const companyName = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
  const ticker = tickerMatch ? tickerMatch[1] : null;
  const fiscalYear = fyMatch ? (fyMatch[0].toUpperCase().startsWith('FY') ? fyMatch[0].toUpperCase() : `FY${fyMatch[0]}`) : null;

  const found = metrics.filter((m) => m.value !== null);
  const summaryLines = [
    `Document Summary: ${companyName}${ticker ? ` (${ticker})` : ''}${fiscalYear ? ` — ${fiscalYear}` : ''}`,
    `Pages Analyzed: ${pages.length} | Identified Sections: ${sections.length}`,
    '',
    found.length > 0
      ? 'Key Extracted Financial Metrics (USD Millions):'
      : 'No standardized financial metrics were matched automatically.',
    ...found.map((m) => `- ${m.metric_label}: $${m.value!.toLocaleString('en-US', { maximumFractionDigits: 2 })}M (p. ${m.page_number})`),
    '',
    '[Note: Extracted locally on your device using PDF.js — Phase 1 Deterministic Mode.]',
  ];

  return {
    pages,
    sections,
    metrics,
    wordCount,
    summary: summaryLines.join('\n'),
    companyName,
    ticker,
    fiscalYear,
  };
}
