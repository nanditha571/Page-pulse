import { motion } from 'framer-motion';

function formatMetric(key, value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (key === 'responseTime') {
    return `${value} ms`;
  }

  if (typeof value === 'number') {
    return value.toLocaleString();
  }

  return value;
}

function getStatusTone(status) {
  if (typeof status !== 'number') return 'neutral';
  if (status >= 200 && status < 300) return 'success';
  if (status >= 300 && status < 400) return 'warning';
  return 'danger';
}

function getResponseTone(responseTime) {
  if (typeof responseTime !== 'number') return 'neutral';
  if (responseTime < 300) return 'success';
  if (responseTime <= 1000) return 'warning';
  return 'danger';
}

function getAltTone(missingAltImages) {
  if (typeof missingAltImages !== 'number') return 'neutral';
  if (missingAltImages === 0) return 'success';
  if (missingAltImages <= 3) return 'warning';
  return 'danger';
}

function StatusDot({ tone }) {
  return <span className={`status-dot status-dot--${tone}`} aria-hidden="true" />;
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const cardVariant = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
};

function MetricCard({ className, label, value, description, tone, isIndicator = false }) {
  return (
    <motion.article
      className={`result-card ${className || ''}`}
      variants={cardVariant}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
    >
      <div className="result-card__header">
        <div className="result-card__label-row">
          {isIndicator ? <StatusDot tone={tone} /> : null}
          <span className="result-label">{label}</span>
        </div>
      </div>
      <strong className="result-value">{value}</strong>
      <p className="result-description">{description}</p>
    </motion.article>
  );
}

function ResultsGrid({ metrics }) {
  const statusTone = getStatusTone(metrics.status);
  const responseTone = getResponseTone(metrics.responseTime);
  const altTone = getAltTone(metrics.missingAltImages);

  return (
    <motion.div
      className="dashboard-grid"
      variants={stagger}
      initial="hidden"
      animate="visible"
    >
      <MetricCard
        className="result-card--title"
        label="Page Title"
        value={metrics.title || 'Untitled page'}
        description="The title tag extracted from the document head."
      />

      <MetricCard
        className="result-card--status"
        label="HTTP Status"
        value={formatMetric('status', metrics.status)}
        description={
          statusTone === 'success'
            ? 'Request successful.'
            : statusTone === 'warning'
              ? 'Redirect detected.'
              : statusTone === 'danger'
                ? 'Client or server error.'
                : 'Status unavailable.'
        }
        tone={statusTone}
        isIndicator
      />

      <MetricCard
        className="result-card--response"
        label="Response Time"
        value={formatMetric('responseTime', metrics.responseTime)}
        description={
          responseTone === 'success'
            ? 'Fast response.'
            : responseTone === 'warning'
              ? 'Moderate response.'
              : responseTone === 'danger'
                ? 'Slow response.'
                : 'Timing unavailable.'
        }
        tone={responseTone}
        isIndicator
      />

      <MetricCard
        className="result-card--seo"
        label="H1 Count"
        value={formatMetric('h1Count', metrics.h1Count)}
        description="Heading structure for crawlers and screen readers."
      />

      <MetricCard
        className="result-card--accessibility"
        label="Images Missing Alt"
        value={formatMetric('missingAltImages', metrics.missingAltImages)}
        description={
          altTone === 'success'
            ? 'All images include alt text.'
            : altTone === 'warning'
              ? 'A few images need alt text.'
              : altTone === 'danger'
                ? 'Too many images lack alt text.'
                : 'Accessibility status unavailable.'
        }
        tone={altTone}
        isIndicator
      />

      <MetricCard
        className="result-card--content"
        label="Word Count"
        value={formatMetric('wordCount', metrics.wordCount)}
        description="Approximate visible word count."
      />

      <motion.article
        className="result-card result-card--meta"
        variants={cardVariant}
        whileHover={{ y: -3 }}
        transition={{ duration: 0.25 }}
      >
        <div className="result-card__header">
          <span className="result-label">Meta Description</span>
        </div>
        <strong className="result-value result-value--full">
          {metrics.metaDescription || 'No meta description detected'}
        </strong>
        <p className="result-description">Search summary text extracted from the document head.</p>
      </motion.article>
    </motion.div>
  );
}

export default ResultsGrid;
