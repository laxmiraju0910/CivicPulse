// EditIssueModal renders a modal dialog for editing an existing civic complaint.
// Props:
// - issue: the complaint object currently being edited
// - onSave: callback receiving the updated issue object
// - onClose: callback to close the modal without saving

import { useState, useRef } from 'react';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../data/issueConstants';
import { validateIssueForm } from '../utils/issueValidation';
import { hasValidCoordinates } from '../utils/mapHelpers';
import { useModalAccessibility } from '../utils/useModalAccessibility';

export default function EditIssueModal({ issue, onSave, onClose }) {
  const [formData, setFormData] = useState({
    title: issue?.title || '',
    description: issue?.description || '',
    category: issue?.category || '',
    location: issue?.location || '',
    priority: issue?.priority || 'Medium',
  });

  const [errors, setErrors] = useState({});
  const titleInputRef = useRef(null);
  const modalRef = useModalAccessibility(Boolean(issue), onClose, titleInputRef);

  if (!issue) return null;

  // Include legacy sample categories (e.g., "Roads & Pavements") if the issue uses one
  const availableCategories =
    !issue.category || CATEGORY_OPTIONS.includes(issue.category)
      ? CATEGORY_OPTIONS
      : [issue.category, ...CATEGORY_OPTIONS];

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateIssueForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Spread the original issue first so id, date, status, coordinates, and photo are preserved
    onSave({
      ...issue,
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      location: formData.location.trim(),
      priority: formData.priority,
    });
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-modal-title"
      onClick={onClose}
    >
      {/* Stop click propagation so clicking inside the modal card does not close it */}
      <div
        ref={modalRef}
        tabIndex={-1}
        className="modal-card"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="issue-id">{issue.id}</span>
            <h2 id="edit-modal-title" className="modal-title">
              Edit Complaint
            </h2>
            <p className="modal-subtitle">
              Reported on {issue.date || 'Date unavailable'}
              {hasValidCoordinates(issue) &&
                ` · Pinned (${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)})`}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close edit modal"
          >
            ✕
          </button>
        </div>

        <form className="report-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="edit-title" className="form-label">
              Issue Title <span className="required-mark">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="edit-title"
              name="title"
              type="text"
              className={`form-input ${errors.title ? 'form-input-error' : ''}`}
              value={formData.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'edit-title-error' : undefined}
            />
            {errors.title && (
              <p id="edit-title-error" className="field-error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="edit-category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <select
                id="edit-category"
                name="category"
                className={`form-input ${errors.category ? 'form-input-error' : ''}`}
                value={formData.category}
                onChange={handleChange}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'edit-category-error' : undefined}
              >
                <option value="">Select a category</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p id="edit-category-error" className="field-error">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="edit-location" className="form-label">
                Location <span className="required-mark">*</span>
              </label>
              <input
                id="edit-location"
                name="location"
                type="text"
                className={`form-input ${errors.location ? 'form-input-error' : ''}`}
                value={formData.location}
                onChange={handleChange}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? 'edit-location-error' : undefined}
              />
              {errors.location && (
                <p id="edit-location-error" className="field-error">
                  {errors.location}
                </p>
              )}
            </div>
          </div>

          <fieldset className="form-group form-fieldset">
            <legend className="form-label">
              Priority <span className="required-mark">*</span>
            </legend>
            <div className="priority-group">
              {PRIORITY_OPTIONS.map((level) => {
                const isSelected = formData.priority === level;
                return (
                  <label
                    key={level}
                    className={`priority-option priority-${level.toLowerCase()} ${
                      isSelected ? 'priority-option-active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={level}
                      checked={isSelected}
                      onChange={handleChange}
                    />
                    <span>{level}</span>
                  </label>
                );
              })}
            </div>
            {errors.priority && <p className="field-error">{errors.priority}</p>}
          </fieldset>

          <div className="form-group">
            <label htmlFor="edit-description" className="form-label">
              Detailed Description <span className="required-mark">*</span>
            </label>
            <textarea
              id="edit-description"
              name="description"
              rows="3"
              className={`form-input form-textarea ${errors.description ? 'form-input-error' : ''}`}
              placeholder="Describe the issue details..."
              value={formData.description}
              onChange={handleChange}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'edit-description-error' : undefined}
            />
            {errors.description && (
              <p id="edit-description-error" className="field-error">
                {errors.description}
              </p>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
