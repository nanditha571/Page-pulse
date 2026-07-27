function DownloadReportButton({ onClick, isLoading, disabled }) {
  return (
    <button className="download-report-button" type="button" onClick={onClick} disabled={disabled || isLoading}>
      {isLoading ? (
        <span className="download-report-button__content">
          <span className="download-report-button__spinner" aria-hidden="true" />
          Generating…
        </span>
      ) : (
        <span className="download-report-button__content">
          <span className="download-report-button__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v11" />
              <path d="m7 10 5 4 5-4" />
              <path d="M5 18h14" />
            </svg>
          </span>
          Download PDF
        </span>
      )}
    </button>
  );
}

export default DownloadReportButton;
