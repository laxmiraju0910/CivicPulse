// ConfirmDeleteModal renders a confirmation dialog before permanently deleting an issue.
// Props:
// - issue: the issue object selected for deletion
// - onConfirm: callback executed when the user confirms deletion
// - onCancel: callback executed when the user cancels

import { useRef } from 'react';
import { useModalAccessibility } from '../utils/useModalAccessibility';

export default function ConfirmDeleteModal({ issue, onConfirm, onCancel }) {
  const cancelBtnRef = useRef(null);
  const modalRef = useModalAccessibility(Boolean(issue), onCancel, cancelBtnRef);

  if (!issue) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={onCancel}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="modal-card modal-card-sm"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="delete-icon-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
        </div>

        <h2 id="delete-modal-title" className="modal-title">
          Delete Complaint {issue.id}?
        </h2>
        <p className="delete-modal-text">
          Are you sure you want to delete <strong>&ldquo;{issue.title}&rdquo;</strong>? This action
          will remove the complaint from your dashboard and LocalStorage.
        </p>

        <div className="modal-actions-center">
          <button
            ref={cancelBtnRef}
            type="button"
            className="secondary-btn"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="danger-btn"
            onClick={() => onConfirm(issue.id)}
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}
