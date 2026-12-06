// Shared option lists and badge CSS class maps reused across components
// so categories, priorities, statuses, and colors stay consistent everywhere.

export const CATEGORY_OPTIONS = [
  'Pothole',
  'Garbage',
  'Broken Streetlight',
  'Water Leakage',
  'Other',
];

export const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

export const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];

export const STATUS_BADGE_MAP = {
  Pending: 'badge-pending',
  'In Progress': 'badge-progress',
  Resolved: 'badge-resolved',
};

export const STATUS_SELECT_MAP = {
  Pending: 'select-status-pending',
  'In Progress': 'select-status-progress',
  Resolved: 'select-status-resolved',
};

export const PRIORITY_BADGE_MAP = {
  Low: 'priority-tag-low',
  Medium: 'priority-tag-medium',
  High: 'priority-tag-high',
};
