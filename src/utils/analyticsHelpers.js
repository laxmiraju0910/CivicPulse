// Pure helper functions that derive all Admin Analytics metrics and chart
// datasets directly from the shared `issues` array in App.jsx.

const STATUS_COLORS = {
  Pending: '#f59e0b',
  'In Progress': '#2563eb',
  Resolved: '#10b981',
};

const PRIORITY_COLORS = {
  Low: '#64748b',
  Medium: '#2563eb',
  High: '#ef4444',
};

function safeIssuesList(issues) {
  return Array.isArray(issues) ? issues.filter((item) => item && typeof item === 'object') : [];
}

// Calculate top summary numbers and safe Resolution Rate (avoids division by zero)
export function calculateSummaryMetrics(issues) {
  const list = safeIssuesList(issues);
  const total = list.length;
  const pending = list.filter((issue) => issue.status === 'Pending').length;
  const inProgress = list.filter((issue) => issue.status === 'In Progress').length;
  const resolved = list.filter((issue) => issue.status === 'Resolved').length;

  const resolutionRate =
    total === 0 ? 0 : Number(((resolved / total) * 100).toFixed(1));

  return {
    total,
    pending,
    inProgress,
    resolved,
    resolutionRate,
  };
}

// Group complaints by category for the Category Distribution chart
export function getCategoryDistribution(issues) {
  const list = safeIssuesList(issues);
  const countsMap = {};

  list.forEach((issue) => {
    const category = String(issue.category || '').trim() || 'Other';
    countsMap[category] = (countsMap[category] || 0) + 1;
  });

  return Object.entries(countsMap)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

// Group complaints by status in fixed order for the Status Distribution chart
export function getStatusDistribution(issues) {
  const list = safeIssuesList(issues);
  const statuses = ['Pending', 'In Progress', 'Resolved'];

  return statuses.map((status) => ({
    name: status,
    count: list.filter((issue) => issue.status === status).length,
    color: STATUS_COLORS[status],
  }));
}

// Group complaints by reported month (from issue.date) sorted chronologically
export function getMonthlyTrends(issues) {
  const list = safeIssuesList(issues);
  const monthGroups = {};

  list.forEach((issue) => {
    if (!issue.date) return;
    const parsedTime = Date.parse(issue.date);
    if (Number.isNaN(parsedTime)) return;

    const dateObj = new Date(parsedTime);
    const year = dateObj.getFullYear();
    const monthNumber = String(dateObj.getMonth() + 1).padStart(2, '0');
    const monthKey = `${year}-${monthNumber}`;
    const monthLabel = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    });

    if (!monthGroups[monthKey]) {
      monthGroups[monthKey] = {
        monthKey,
        month: monthLabel,
        count: 0,
      };
    }

    monthGroups[monthKey].count += 1;
  });

  return Object.values(monthGroups).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );
}

// Group complaints by priority (Low, Medium, High)
export function getPriorityDistribution(issues) {
  const list = safeIssuesList(issues);
  const priorities = ['Low', 'Medium', 'High'];

  return priorities.map((level) => ({
    name: level,
    count: list.filter((issue) => (issue.priority || 'Medium') === level).length,
    color: PRIORITY_COLORS[level],
  }));
}

// Return the most recently reported or updated complaints
export function getRecentActivity(issues, limit = 5) {
  const list = safeIssuesList(issues);

  return [...list]
    .sort((a, b) => {
      const timeA = a.updatedAt ? Date.parse(a.updatedAt) : Date.parse(a.date || '');
      const timeB = b.updatedAt ? Date.parse(b.updatedAt) : Date.parse(b.date || '');
      const safeTimeA = Number.isNaN(timeA) ? 0 : timeA;
      const safeTimeB = Number.isNaN(timeB) ? 0 : timeB;

      if (safeTimeB !== safeTimeA) {
        return safeTimeB - safeTimeA;
      }

      const idA = Number.parseInt(String(a.id || '').replace('CP-', ''), 10) || 0;
      const idB = Number.parseInt(String(b.id || '').replace('CP-', ''), 10) || 0;
      return idB - idA;
    })
    .slice(0, limit);
}
