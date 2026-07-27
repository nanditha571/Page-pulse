import { motion } from 'framer-motion';

function ErrorState({ message, onRetry }) {
  return (
    <motion.article
      className="error-card"
      role="alert"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="error-card__icon" aria-hidden="true">
        <span />
      </div>
      <div className="error-card__content">
        <h3>Analysis failed</h3>
        <p>{message}</p>
      </div>
      {onRetry ? (
        <button className="secondary-button" type="button" onClick={onRetry}>
          Retry
        </button>
      ) : null}
    </motion.article>
  );
}

export default ErrorState;
