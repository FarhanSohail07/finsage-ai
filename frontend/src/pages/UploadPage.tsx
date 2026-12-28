import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, FileUp, Loader2, Sparkles } from 'lucide-react';
import { loadSampleDocuments, uploadDocument } from '../services/api';
import type { DocumentDetail } from '../types/financial';

interface UploadPageProps {
  onUploadSuccess: (doc: DocumentDetail) => void;
  onSamplesLoaded: () => void;
}

export function UploadPage({ onUploadSuccess, onSamplesLoaded }: UploadPageProps) {
  const [file, setFile] = useState<File | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [ticker, setTicker] = useState('');
  const [fiscalYear, setFiscalYear] = useState('');
  const [documentType, setDocumentType] = useState('Annual Report');
  const [uploading, setUploading] = useState(false);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccessMsg(null);
    const selected = e.target.files?.[0] ?? null;
    if (selected && !selected.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF file (.pdf).');
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF file to upload.');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      if (companyName.trim()) formData.append('company_name', companyName.trim());
      if (ticker.trim()) formData.append('ticker', ticker.trim().toUpperCase());
      if (fiscalYear.trim()) formData.append('fiscal_year', fiscalYear.trim());
      formData.append('document_type', documentType);

      const created = await uploadDocument(formData);
      setSuccessMsg(`Successfully parsed "${created.filename}" (${created.page_count} pages).`);
      setFile(null);
      setCompanyName('');
      setTicker('');
      setFiscalYear('');
      onUploadSuccess(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleLoadSamples = async () => {
    setLoadingSamples(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const docs = await loadSampleDocuments();
      setSuccessMsg(`Sample annual reports ready (${docs.length} total documents in workspace).`);
      onSamplesLoaded();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sample reports.');
    } finally {
      setLoadingSamples(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-widest text-secondary font-semibold">
          PDF Ingestion Pipeline
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-navy-deep mt-1">
          Upload Financial Document
        </h2>
        <p className="text-sm text-on-surface-variant mt-1">
          Upload an annual report, 10-K, or quarterly financial PDF. FinSage AI extracts page text,
          detects sections, and parses key financial metrics deterministically.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-[#FFDAD6] border border-error/30 px-4 py-3 text-sm text-error flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-success-container border border-success/30 px-4 py-3 text-sm text-success flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-surface-lowest border border-outline-variant p-4 sm:p-6 space-y-5 shadow-sm"
      >
        <label className="block border-2 border-dashed border-outline-variant hover:border-navy-deep rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-colors bg-surface-low/60">
          <input type="file" accept=".pdf,application/pdf" onChange={handleFileChange} className="hidden" />
          <div className="w-12 h-12 rounded-full bg-navy-deep text-champagne-gold flex items-center justify-center mx-auto mb-3">
            <FileUp className="w-5 h-5" />
          </div>
          {file ? (
            <div>
              <p className="text-sm font-semibold text-navy-deep">{file.name}</p>
              <p className="text-xs font-mono text-on-surface-variant mt-1">
                {(file.size / 1024).toFixed(1)} KB · Ready to ingest
              </p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-navy-deep">Click to choose a PDF financial report</p>
              <p className="text-xs text-on-surface-variant mt-1">
                Supports annual reports, 10-K, 10-Q, and financial statements (max 25 MB)
              </p>
            </div>
          )}
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-navy-deep mb-1.5">
              Company Name (optional)
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Auto-detected if blank"
              className="w-full rounded-lg bg-surface-low border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/60 focus:outline-none focus:border-navy-deep"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-deep mb-1.5">
              Ticker Symbol (optional)
            </label>
            <input
              type="text"
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              placeholder="e.g. AAPL, MSFT"
              className="w-full rounded-lg bg-surface-low border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/60 focus:outline-none focus:border-navy-deep"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-deep mb-1.5">
              Fiscal Year (optional)
            </label>
            <input
              type="text"
              value={fiscalYear}
              onChange={(e) => setFiscalYear(e.target.value)}
              placeholder="e.g. FY2024"
              className="w-full rounded-lg bg-surface-low border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface placeholder-on-surface-variant/60 focus:outline-none focus:border-navy-deep"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy-deep mb-1.5">Document Type</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full rounded-lg bg-surface-low border border-outline-variant px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-navy-deep"
            >
              <option value="Annual Report">Annual Report (10-K)</option>
              <option value="Quarterly Report">Quarterly Report (10-Q)</option>
              <option value="Financial Statement">Financial Statement</option>
              <option value="Earnings Release">Earnings Release</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleLoadSamples}
            disabled={loadingSamples}
            className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-md bg-surface-low hover:bg-surface-container text-navy-deep border border-outline-variant text-xs font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {loadingSamples ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-champagne-gold" />
            )}
            Ensure Sample Reports Loaded
          </button>

          <button
            type="submit"
            disabled={uploading || !file}
            className="w-full sm:w-auto justify-center px-5 py-2.5 rounded-md bg-navy-deep hover:bg-navy-muted text-white text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileUp className="w-4 h-4" />}
            {uploading ? 'Extracting & Analyzing...' : 'Upload & Analyze PDF'}
          </button>
        </div>
      </form>
    </div>
  );
}
