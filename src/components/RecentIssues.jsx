// RecentIssues displays the list of recent civic complaints.
// It uses React's useState hook to let the user filter issues by status.

import { useState, useMemo } from 'react';
import IssueCard from './IssueCard';
import { STATUS_OPTIONS } from '../data/issueConstants';

const STATUS_FILTERS = ['All', ...STATUS_OPTIONS];

export default function RecentIssues({ issues, onNavigateToReport }) {
  // useState stores the currently selected filter tab (defaults to 'All')
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Filter the issues array based on the selected status
  const filteredIssues = useMemo(() => {
    if (!Array.isArray(issues)) return [];
    return selectedStatus === 'All'
      ? issues
      : issues.filter((issue) => issue?.status === selectedStatus);
  }, [issues, selectedStatus]);

  const totalCount = Array.isArray(issues) ? issues.length : 0;

  return (
    <section className="recent-issues-section" aria-label="Recent Civic Issues">
      <div className="section-header">
        <div>
          <h2 className="section-title">Recent Issues</h2>
          <p className="section-subtitle">
            Showing {filteredIssues.length} of {totalCount} reported civic complaints
          </p>
        </div>

        {/* Status Filter Buttons */}
        <div className="filter-group" role="tablist" aria-label="Filter issues by status">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={selectedStatus === status}
              className={`filter-btn ${selectedStatus === status ? 'filter-btn-active' : ''}`}
              onClick={() => setSelectedStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Conditional Rendering: show empty message if no issues match, otherwise show the cards */}
      {totalCount === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">No civic complaints reported yet</p>
          <p className="empty-state-text">
            Log a new issue to start tracking city inspections and repairs.
          </p>
          {onNavigateToReport && (
            <button type="button" className="primary-btn" onClick={onNavigateToReport}>
              + Report First Issue
            </button>
          )}
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">No issues with status &ldquo;{selectedStatus}&rdquo;</p>
          <p className="empty-state-text">
            Try switching filters to view complaints in other stages.
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => setSelectedStatus('All')}
          >
            Show All Issues
          </button>
        </div>
      ) : (
        <div className="issues-grid">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      )}
    </section>
  );
}
