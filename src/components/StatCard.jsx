// StatCard is a reusable UI component for displaying a single dashboard metric.
// It accepts props so the same component structure can render Total, Pending, In Progress, and Resolved cards.

import { memo } from 'react';

function StatCard({ label, count, helperText, tone, icon }) {
  return (
    <article className={`stat-card stat-card-${tone}`}>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon stat-icon-${tone}`} aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="stat-value">{count}</p>
      <p className="stat-helper">{helperText}</p>
    </article>
  );
}

export default memo(StatCard);
