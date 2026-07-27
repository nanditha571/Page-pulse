import { motion } from 'framer-motion';

const skeletonCards = [
  { className: 'is-wide', lines: 'title' },
  { className: 'is-small' },
  { className: 'is-medium' },
  { className: 'is-small' },
  { className: 'is-small' },
  { className: 'is-medium' },
  { className: 'is-wide' },
];

function LoadingState() {
  return (
    <motion.div
      className="loading-state"
      aria-busy="true"
      aria-live="polite"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="loading-state__header">
        <div className="loading-spinner" aria-hidden="true" />
        <div>
          <h3>Analyzing website…</h3>
          <p>Fetching page data and building the dashboard.</p>
        </div>
      </div>

      <div className="loading-progress" aria-hidden="true">
        <span />
      </div>

      <div className="dashboard-grid">
        {skeletonCards.map((card, index) => (
          <article className={`result-card result-card--skeleton ${card.className || ''}`} key={index}>
            <span className="skeleton skeleton__label" />
            <span className={`skeleton ${card.lines === 'title' ? 'skeleton__value' : 'skeleton__value--sm'}`} />
            <span className="skeleton skeleton__description" />
          </article>
        ))}
      </div>
    </motion.div>
  );
}

export default LoadingState;
