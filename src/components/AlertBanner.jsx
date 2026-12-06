// Reusable notification banner for consistent success and error feedback.

export default function AlertBanner({ type = 'success', message, onDismiss }) {
  if (!message) return null;

  const isError = type === 'error';

  return (
    <div
      className={isError ? 'alert-banner error-banner' : 'alert-banner success-banner'}
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
    >
      <div className="alert-banner-content">
        {isError ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <circle cx="12" cy="16" r="0.8" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polyline points="9 12 11.5 14.5 16 9.5" />
          </svg>
        )}
        <span>{message}</span>
      </div>

      {onDismiss && (
        <button
          type="button"
          className="banner-close-btn"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          ✕
        </button>
      )}
    </div>
  );
}
