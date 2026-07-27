import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ConfirmDialog from './ConfirmDialog';

/* ── helpers ─────────────────────────────────────────────────────────────── */

function extractDomain(url) {
  try {
    return new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
  } catch {
    return url;
  }
}

function formatTimeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

function getStatusTone(status) {
  if (typeof status !== 'number') return 'neutral';
  if (status >= 200 && status < 300) return 'success';
  if (status >= 300 && status < 400) return 'warning';
  return 'danger';
}

/* ── component ───────────────────────────────────────────────────────────── */

function RecentAnalyses({ entries, onSelect, onClear }) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <motion.section
      className="recent-section reveal"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="recent-header">
        <h3>Recent Analyses</h3>
        {entries.length > 0 ? (
          <button
            className="clear-history-btn"
            type="button"
            onClick={() => setShowConfirm(true)}
          >
            Clear History
          </button>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <div className="recent-empty">
          <p>No recent analyses yet.</p>
        </div>
      ) : (
        <div className="recent-list" role="list">
          <AnimatePresence>
            {entries.map((entry) => (
              <motion.button
                key={entry.url}
                className="recent-row"
                role="listitem"
                onClick={() => onSelect(entry)}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                title={entry.url}
              >
                <img
                  className="recent-row__favicon"
                  src={`https://www.google.com/s2/favicons?domain=${extractDomain(entry.url)}&sz=64`}
                  alt=""
                  width="20"
                  height="20"
                  loading="lazy"
                />
                <span className="recent-row__domain">{extractDomain(entry.url)}</span>
                <span className="recent-row__meta">
                  <span className={`status-dot status-dot--${getStatusTone(entry.status)}`} aria-hidden="true" />
                  {entry.status}
                </span>
                <span className="recent-row__time">{entry.responseTime}ms</span>
                <span className="recent-row__timestamp">{formatTimeAgo(entry.timestamp)}</span>
                <span className="recent-row__chevron" aria-hidden="true">›</span>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {showConfirm ? (
          <ConfirmDialog
            title="Clear History"
            message="Are you sure you want to clear all recent analyses? This action cannot be undone."
            onConfirm={() => {
              onClear();
              setShowConfirm(false);
            }}
            onCancel={() => setShowConfirm(false)}
          />
        ) : null}
      </AnimatePresence>
    </motion.section>
  );
}

export default RecentAnalyses;
