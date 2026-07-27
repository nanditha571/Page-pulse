import { useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    },
    [onCancel]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <motion.div
      className="confirm-overlay"
      onClick={onCancel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
    >
      <motion.div
        className="confirm-dialog"
        role="alertdialog"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <h4 id="confirm-title" className="confirm-dialog__title">{title}</h4>
        <p id="confirm-message" className="confirm-dialog__message">{message}</p>
        <div className="confirm-dialog__actions">
          <button className="cancel-button" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className="danger-button" type="button" onClick={onConfirm}>
            Clear
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default ConfirmDialog;
