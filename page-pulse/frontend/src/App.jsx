import { useEffect, useMemo, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Header from './components/Header';
import AnalyzeForm from './components/AnalyzeForm';
import ErrorState from './components/ErrorState';
import DownloadReportButton from './components/DownloadReportButton';
import LoadingState from './components/LoadingState';
import ResultsGrid from './components/ResultsGrid';
import RecentAnalyses from './components/RecentAnalyses';
import Footer from './components/Footer';
import { downloadReport } from './utils/downloadReport';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const THEME_STORAGE_KEY = 'page-pulse-theme';
const RECENT_STORAGE_KEY = 'page-pulse-recent';
const MAX_RECENT = 10;

const initialMetrics = {
  status: null,
  responseTime: null,
  title: '',
  metaDescription: '',
  h1Count: null,
  missingAltImages: null,
  wordCount: null,
};

function normalizeInputUrl(value) {
  const trimmed = value.trim();

  if (!trimmed) {
    return '';
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  return `https://${trimmed}`;
}

function getPreferredTheme() {
  if (typeof window === 'undefined') {
    return 'dark';
  }

  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (storedTheme === 'dark' || storedTheme === 'light') {
    return storedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/* ── Recent analyses helpers ──────────────────────────────────────────────── */

function loadRecentAnalyses() {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecentAnalyses(entries) {
  try {
    window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    /* localStorage full or unavailable — fail silently */
  }
}

function addRecentEntry(entries, newEntry) {
  const filtered = entries.filter((e) => e.url !== newEntry.url);
  const updated = [newEntry, ...filtered].slice(0, MAX_RECENT);
  saveRecentAnalyses(updated);
  return updated;
}

/* ── App ──────────────────────────────────────────────────────────────────── */

function App() {
  const [url, setUrl] = useState('');
  const [analyzedUrl, setAnalyzedUrl] = useState('');
  const [metrics, setMetrics] = useState(initialMetrics);
  const [error, setError] = useState('');
  const [reportError, setReportError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);
  const [theme, setTheme] = useState(getPreferredTheme);
  const [recentAnalyses, setRecentAnalyses] = useState(loadRecentAnalyses);

  const hasResults = useMemo(
    () => metrics.status !== null,
    [metrics.status]
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  }

  /* Core analysis logic — extracted so it can be called with any URL */
  const runAnalysis = useCallback(async (targetUrl) => {
    setError('');
    setReportError('');
    setIsLoading(true);

    try {
      const normalizedUrl = normalizeInputUrl(targetUrl);

      if (!normalizedUrl) {
        throw new Error('Enter a URL to analyze.');
      }

      const response = await fetch(`${API_BASE_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: normalizedUrl }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || 'The analysis request failed.');
      }

      setMetrics(payload);
      setAnalyzedUrl(normalizedUrl);

      /* Save to recent analyses */
      setRecentAnalyses((prev) =>
        addRecentEntry(prev, {
          url: normalizedUrl,
          status: payload.status,
          responseTime: payload.responseTime,
          timestamp: Date.now(),
        })
      );
    } catch (fetchError) {
      setMetrics(initialMetrics);
      setAnalyzedUrl('');
      setError(fetchError.message || 'Something went wrong while analyzing the page.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function handleAnalyze(event) {
    event.preventDefault();
    await runAnalysis(url);
  }

  function handleRetry() {
    handleAnalyze({ preventDefault() {} });
  }

  function handleSelectRecent(entry) {
    setUrl(entry.url);
    runAnalysis(entry.url);
  }

  function handleClearHistory() {
    setRecentAnalyses([]);
    saveRecentAnalyses([]);
  }

  async function handleDownloadReport() {
    if (!hasResults || isDownloadingReport) {
      return;
    }

    setReportError('');
    setIsDownloadingReport(true);

    try {
      await downloadReport({ analyzedUrl, metrics });
    } catch (_downloadError) {
      setReportError('Unable to generate the PDF report.');
    } finally {
      setIsDownloadingReport(false);
    }
  }

  return (
    <div className="app-shell" id="top">
      <Header theme={theme} onThemeToggle={toggleTheme} />

      <main className="page">
        <motion.section
          className="hero-card reveal"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-card__bg" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className="hero-copy">
            <span className="eyebrow">Website intelligence for teams</span>
            <h1>Analyze any webpage in&nbsp;seconds.</h1>
            <p>
              Page Pulse checks response time, metadata, heading structure,
              image accessibility, and word count — all in one clean report.
            </p>

            <div className="hero-pills" aria-hidden="true">
              <span>Fast</span>
              <span>Responsive</span>
              <span>Accessible</span>
            </div>
          </div>

          <AnalyzeForm
            url={url}
            onUrlChange={setUrl}
            onSubmit={handleAnalyze}
            isLoading={isLoading}
          />
        </motion.section>

        <RecentAnalyses
          entries={recentAnalyses}
          onSelect={handleSelectRecent}
          onClear={handleClearHistory}
        />

        <motion.section
          className="results-section reveal"
          id="results"
          aria-live="polite"
          aria-busy={isLoading}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-heading">
            <div className="section-heading__content">
              <span className="section-kicker">Analytics dashboard</span>
              <h2>Analysis results</h2>
              <p>Every returned value is shown in a clean, scan-friendly card layout.</p>
            </div>
            <div className="section-heading__actions">
              <DownloadReportButton
                onClick={handleDownloadReport}
                isLoading={isDownloadingReport}
                disabled={!hasResults || isLoading}
              />
            </div>
          </div>

          {reportError ? <div className="report-error">{reportError}</div> : null}

          {error ? <ErrorState message={error} onRetry={hasResults || url ? handleRetry : null} /> : null}
          {isLoading ? <LoadingState /> : hasResults ? <ResultsGrid metrics={metrics} /> : <EmptyState />}
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}

function EmptyState() {
  return (
    <motion.div
      className="empty-state reveal"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.45 }}
    >
      <div className="empty-state__orb" aria-hidden="true">
        <span />
      </div>
      <h3>No analysis yet</h3>
      <p>Paste a URL above to generate a premium report for any website.</p>
    </motion.div>
  );
}

export default App;
