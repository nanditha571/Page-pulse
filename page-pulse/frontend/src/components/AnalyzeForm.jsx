function AnalyzeForm({ url, onUrlChange, onSubmit, isLoading }) {
  return (
    <form className="analyzer-form" onSubmit={onSubmit} id="analyze">
      <label className="field-label" htmlFor="url-input">
        Website URL
      </label>
      <div className="input-row">
        <div className="input-shell">
          <span className="input-shell__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </span>
          <input
            id="url-input"
            name="url"
            type="text"
            inputMode="url"
            placeholder="https://example.com"
            value={url}
            onChange={(event) => onUrlChange(event.target.value)}
            autoComplete="off"
            spellCheck="false"
            required
            aria-describedby="url-help"
          />
        </div>
        <button className="primary-button" type="submit" disabled={isLoading}>
          {isLoading ? (
            <span className="button-content">
              <span className="spinner" aria-hidden="true" />
              Analyzing...
            </span>
          ) : (
            'Analyze'
          )}
        </button>
      </div>
      <p className="field-help" id="url-help">
        Paste a domain or full URL. We normalize the address before analysis.
      </p>
      <div className={`form-progress ${isLoading ? 'is-active' : ''}`} aria-hidden="true">
        <span />
      </div>
    </form>
  );
}

export default AnalyzeForm;
