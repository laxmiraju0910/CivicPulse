// IssueDetailsModal displays the full information for a complaint selected from the Map View.

import { useRef } from 'react';
import { STATUS_BADGE_MAP, PRIORITY_BADGE_MAP } from '../data/issueConstants';
import { hasValidCoordinates } from '../utils/mapHelpers';
import { useModalAccessibility } from '../utils/useModalAccessibility';

export default function IssueDetailsModal({ issue, onClose, onManageIssues }) {
  const closeBtnRef = useRef(null);
  const modalRef = useModalAccessibility(Boolean(issue), onClose, closeBtnRef);

  if (!issue) return null;

  const status = issue.status || 'Pending';
  const statusClass = STATUS_BADGE_MAP[status] || 'badge-pending';
  const priority = issue.priority || 'Medium';
  const priorityClass = PRIORITY_BADGE_MAP[priority] || 'priority-tag-medium';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-modal-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <div className="details-badges-row">
              <span className="issue-id">{issue.id}</span>
              <span className={`status-badge ${statusClass}`}>{status}</span>
              <span className={`priority-tag ${priorityClass}`}>{priority} Priority</span>
            </div>
            <h2 id="details-modal-title" className="modal-title">
              {issue.title || 'Untitled Complaint'}
            </h2>
            <p className="modal-subtitle">
              {issue.category || 'Other'} · Reported on {issue.date || 'Date unavailable'}
            </p>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close complaint details"
          >
            ✕
          </button>
        </div>

        <div className="details-body">
          <div className="details-field">
            <span className="details-label">Location</span>
            <p className="details-value">{issue.location || 'Location not specified'}</p>
          </div>

          {hasValidCoordinates(issue) && (
            <div className="details-field">
              <span className="details-label">Map Coordinates</span>
              <p className="details-value">
                Lat: {issue.latitude.toFixed(6)}, Lng: {issue.longitude.toFixed(6)}
              </p>
            </div>
          )}

          <div className="details-field">
            <span className="details-label">Description</span>
            <p className="details-value">
              {issue.description || 'No additional description was provided for this complaint.'}
            </p>
          </div>

          {issue.photo && (
            <div className="details-field">
              <span className="details-label">Attached Photograph</span>
              <img
                src={issue.photo}
                alt={issue.title || 'Complaint photograph'}
                className="details-photo"
              />
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Close
          </button>
          <button type="button" className="primary-btn" onClick={onManageIssues}>
            Manage in All Issues
          </button>
        </div>
      </div>
    </div>
  );
}
