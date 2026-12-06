// IssueCard is a reusable component that displays the details of one civic complaint.
// It receives a single `issue` object as a prop.

import { memo } from 'react';
import { STATUS_BADGE_MAP, PRIORITY_BADGE_MAP } from '../data/issueConstants';

function IssueCard({ issue }) {
  const status = issue?.status || 'Pending';
  const statusClass = STATUS_BADGE_MAP[status] || 'badge-pending';
  const priorityClass = PRIORITY_BADGE_MAP[issue?.priority] || '';

  return (
    <article className="issue-card">
      <div className="issue-card-header">
        <div className="issue-meta-top">
          <span className="issue-id">{issue?.id || 'CP-0000'}</span>
          <span className="issue-category">{issue?.category || 'Other'}</span>
          {issue?.priority && priorityClass && (
            <span className={`priority-tag ${priorityClass}`}>{issue.priority}</span>
          )}
        </div>

        <span className={`status-badge ${statusClass}`}>{status}</span>
      </div>

      <h3 className="issue-title">{issue?.title || 'Untitled Complaint'}</h3>

      {issue?.description && <p className="issue-description">{issue.description}</p>}

      {issue?.photo && (
        <div className="issue-photo-wrap">
          <img
            src={issue.photo}
            alt={issue.title || 'Uploaded civic issue photograph'}
            className="issue-photo-thumb"
            loading="lazy"
          />
        </div>
      )}

      <div className="issue-details">
        <div className="issue-detail-item">
          {/* Location pin icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
            <circle cx="12" cy="11" r="2" />
          </svg>
          <span>{issue?.location || 'Location not specified'}</span>
        </div>

        <div className="issue-detail-item">
          {/* Calendar date icon */}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>{issue?.date || 'Date unavailable'}</span>
        </div>
      </div>
    </article>
  );
}

export default memo(IssueCard);
