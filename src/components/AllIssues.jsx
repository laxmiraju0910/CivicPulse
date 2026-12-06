// AllIssues provides a complete management view for searching, filtering,
// sorting, updating status, editing, and deleting civic complaints.

import { useState, useMemo } from 'react';
import {
  CATEGORY_OPTIONS,
  PRIORITY_OPTIONS,
  STATUS_OPTIONS,
  STATUS_SELECT_MAP,
  PRIORITY_BADGE_MAP,
} from '../data/issueConstants';
import AlertBanner from './AlertBanner';
import EditIssueModal from './EditIssueModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';

const PRIORITY_RANK = {
  High: 3,
  Medium: 2,
  Low: 1,
};

// Helper to parse date strings like "Dec 06, 2026" into timestamps for sorting
function getDateTimestamp(dateString) {
  const timestamp = Date.parse(dateString || '');
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

// Helper to extract the numeric part of an ID like "CP-1024" for tie-breaking
function getNumericId(idString) {
  const num = Number.parseInt(String(idString || '').replace('CP-', ''), 10);
  return Number.isNaN(num) ? 0 : num;
}

export default function AllIssues({
  issues,
  onUpdateIssue,
  onDeleteIssue,
  onStatusChange,
  onNavigateToReport,
}) {
  // Search, filter, and sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Modal states: store the issue object being edited or deleted (null when closed)
  const [editingIssue, setEditingIssue] = useState(null);
  const [deletingIssue, setDeletingIssue] = useState(null);

  // Brief feedback banner shown after edit, delete, or status update
  const [feedback, setFeedback] = useState({ type: 'success', message: '' });

  const safeIssues = useMemo(
    () => (Array.isArray(issues) ? issues.filter((item) => item && typeof item === 'object') : []),
    [issues]
  );

  // Combine standard report categories with any legacy categories found in sample data
  const allCategories = useMemo(
    () =>
      Array.from(
        new Set([
          ...CATEGORY_OPTIONS,
          ...safeIssues.map((issue) => issue.category).filter(Boolean),
        ])
      ),
    [safeIssues]
  );

  // 1. Apply search + category + status + priority filters together
  const filteredIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return safeIssues.filter((issue) => {
      const title = String(issue.title || '').toLowerCase();
      const location = String(issue.location || '').toLowerCase();
      const id = String(issue.id || '').toLowerCase();
      const matchesSearch =
        query === '' ||
        title.includes(query) ||
        location.includes(query) ||
        id.includes(query);

      const matchesCategory =
        categoryFilter === 'All' || issue.category === categoryFilter;

      const matchesStatus =
        statusFilter === 'All' || issue.status === statusFilter;

      const issuePriority = issue.priority || 'Medium';
      const matchesPriority =
        priorityFilter === 'All' || issuePriority === priorityFilter;

      return matchesSearch && matchesCategory && matchesStatus && matchesPriority;
    });
  }, [safeIssues, searchQuery, categoryFilter, statusFilter, priorityFilter]);

  // 2. Sort a shallow copy ([...filteredIssues]) so we never mutate React state directly
  const sortedIssues = useMemo(() => {
    return [...filteredIssues].sort((a, b) => {
      if (sortBy === 'oldest') {
        return (
          getDateTimestamp(a.date) - getDateTimestamp(b.date) ||
          getNumericId(a.id) - getNumericId(b.id)
        );
      }

      if (sortBy === 'priority') {
        const rankA = PRIORITY_RANK[a.priority || 'Medium'] || 0;
        const rankB = PRIORITY_RANK[b.priority || 'Medium'] || 0;
        return (
          rankB - rankA ||
          getDateTimestamp(b.date) - getDateTimestamp(a.date) ||
          getNumericId(b.id) - getNumericId(a.id)
        );
      }

      // Default: 'newest'
      return (
        getDateTimestamp(b.date) - getDateTimestamp(a.date) ||
        getNumericId(b.id) - getNumericId(a.id)
      );
    });
  }, [filteredIssues, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All';

  function handleResetFilters() {
    setSearchQuery('');
    setCategoryFilter('All');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSortBy('newest');
  }

  function handleSaveEdit(updatedIssue) {
    const saved = onUpdateIssue(updatedIssue);
    setEditingIssue(null);
    setFeedback(
      saved === false
        ? { type: 'success', message: '' }
        : {
            type: 'success',
            message: `Complaint ${updatedIssue.id} was updated and saved.`,
          }
    );
  }

  function handleConfirmDelete(issueId) {
    const saved = onDeleteIssue(issueId);
    setDeletingIssue(null);
    setFeedback(
      saved === false
        ? { type: 'success', message: '' }
        : {
            type: 'success',
            message: `Complaint ${issueId} was permanently deleted.`,
          }
    );
  }

  function handleInlineStatusChange(issueId, newStatus) {
    const saved = onStatusChange(issueId, newStatus);
    setFeedback(
      saved === false
        ? { type: 'success', message: '' }
        : {
            type: 'success',
            message: `Status for ${issueId} updated to "${newStatus}".`,
          }
    );
  }

  return (
    <section className="all-issues-section" aria-label="Manage All Civic Issues">
      <AlertBanner
        type={feedback.type}
        message={feedback.message}
        onDismiss={() => setFeedback({ type: 'success', message: '' })}
      />

      <div className="management-card">
        {/* Top Header */}
        <div className="management-header">
          <div>
            <h2 className="section-title">All Civic Complaints</h2>
            <p className="section-subtitle">
              Showing {sortedIssues.length} of {safeIssues.length} total complaints
            </p>
          </div>
          <button type="button" className="primary-btn" onClick={onNavigateToReport}>
            + Report New Issue
          </button>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        <div className="toolbar-grid">
          <div className="search-box">
            <label htmlFor="issues-search" className="sr-only">
              Search complaints by title, location, or ID
            </label>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="issues-search"
              type="search"
              className="search-input"
              placeholder="Search by ID, title, or location..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div>
            <label htmlFor="filter-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category"
              className="toolbar-select"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
            >
              <option value="All">All Categories</option>
              {allCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="filter-status"
              className="toolbar-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-priority" className="sr-only">
              Filter by priority
            </label>
            <select
              id="filter-priority"
              className="toolbar-select"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
            >
              <option value="All">All Priorities</option>
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  {priority} Priority
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sort-issues" className="sr-only">
              Sort complaints
            </label>
            <select
              id="sort-issues"
              className="toolbar-select"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
            >
              <option value="newest">Sort: Newest first</option>
              <option value="oldest">Sort: Oldest first</option>
              <option value="priority">Sort: Highest priority first</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="active-filters-bar">
            <span>Filters applied</span>
            <button
              type="button"
              className="text-link-btn"
              onClick={handleResetFilters}
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Empty State or Issues Table */}
        {safeIssues.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">No civic complaints recorded yet</p>
            <p className="empty-state-text">
              Start by submitting a new civic issue report for city inspection.
            </p>
            <button type="button" className="primary-btn" onClick={onNavigateToReport}>
              + Report New Issue
            </button>
          </div>
        ) : sortedIssues.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">No matching complaints found</p>
            <p className="empty-state-text">
              Try adjusting your search keywords or clearing some filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="secondary-btn"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="issues-table">
              <thead>
                <tr>
                  <th>Issue ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Date Reported</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedIssues.map((issue) => {
                  const displayPriority = issue.priority || 'Medium';
                  const priorityClass =
                    PRIORITY_BADGE_MAP[displayPriority] || 'priority-tag-medium';
                  const statusValue = issue.status || 'Pending';
                  const statusSelectClass =
                    STATUS_SELECT_MAP[statusValue] || 'select-status-pending';

                  return (
                    <tr key={issue.id}>
                      <td data-label="Issue ID">
                        <span className="issue-id">{issue.id}</span>
                      </td>
                      <td data-label="Title" className="table-title-cell">
                        <span className="table-issue-title">{issue.title || 'Untitled Complaint'}</span>
                        {issue.description && (
                          <span className="table-issue-desc">{issue.description}</span>
                        )}
                      </td>
                      <td data-label="Category">
                        <span className="table-category">{issue.category || 'Other'}</span>
                      </td>
                      <td data-label="Location" className="table-location">
                        {issue.location || 'Not specified'}
                      </td>
                      <td data-label="Date Reported" className="table-date">
                        {issue.date || 'Unavailable'}
                      </td>
                      <td data-label="Priority">
                        <span className={`priority-tag ${priorityClass}`}>
                          {displayPriority}
                        </span>
                      </td>
                      <td data-label="Status">
                        <select
                          className={`status-select ${statusSelectClass}`}
                          value={statusValue}
                          onChange={(event) =>
                            handleInlineStatusChange(issue.id, event.target.value)
                          }
                          aria-label={`Change status for ${issue.id}`}
                        >
                          {STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td data-label="Actions">
                        <div className="table-actions">
                          <button
                            type="button"
                            className="action-btn action-edit"
                            onClick={() => setEditingIssue(issue)}
                            aria-label={`Edit ${issue.id}: ${issue.title || 'complaint'}`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="action-btn action-delete"
                            onClick={() => setDeletingIssue(issue)}
                            aria-label={`Delete ${issue.id}: ${issue.title || 'complaint'}`}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Complaint Modal */}
      {editingIssue && (
        <EditIssueModal
          issue={editingIssue}
          onSave={handleSaveEdit}
          onClose={() => setEditingIssue(null)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingIssue && (
        <ConfirmDeleteModal
          issue={deletingIssue}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeletingIssue(null)}
        />
      )}
    </section>
  );
}
