// AnalyticsChartCard is a reusable layout wrapper for all Admin Analytics chart panels.
// It provides consistent card styling, titles, and empty-state handling.

export default function AnalyticsChartCard({
  title,
  subtitle,
  isEmpty,
  emptyMessage,
  children,
}) {
  return (
    <article className="analytics-card">
      <div className="analytics-card-header">
        <h3 className="analytics-card-title">{title}</h3>
        {subtitle && <p className="analytics-card-subtitle">{subtitle}</p>}
      </div>

      {isEmpty ? (
        <div className="chart-empty-state">
          <p>{emptyMessage || 'No complaint data available yet.'}</p>
        </div>
      ) : (
        <div className="chart-body">{children}</div>
      )}
    </article>
  );
}
