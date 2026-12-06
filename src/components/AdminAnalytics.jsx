// AdminAnalytics displays live city performance metrics, Recharts visualizations,
// and recent complaint activity derived directly from the shared `issues` state.

import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { STATUS_BADGE_MAP } from '../data/issueConstants';
import { getSummaryIcon } from '../utils/summaryIcons';
import StatCard from './StatCard';
import AnalyticsChartCard from './AnalyticsChartCard';
import {
  calculateSummaryMetrics,
  getCategoryDistribution,
  getStatusDistribution,
  getMonthlyTrends,
  getPriorityDistribution,
  getRecentActivity,
} from '../utils/analyticsHelpers';

// Clean blue-focused color palette for the category donut chart
const CATEGORY_COLORS = [
  '#2563eb',
  '#0ea5e9',
  '#3b82f6',
  '#6366f1',
  '#14b8a6',
  '#f59e0b',
  '#64748b',
];

export default function AdminAnalytics({
  issues,
  onBackToDashboard,
  onNavigateToIssues,
  onNavigateToReport,
}) {
  // Derive and memoize all summary numbers and chart series from `issues`
  const metrics = useMemo(() => calculateSummaryMetrics(issues), [issues]);
  const categoryData = useMemo(() => getCategoryDistribution(issues), [issues]);
  const statusData = useMemo(() => getStatusDistribution(issues), [issues]);
  const monthlyData = useMemo(() => getMonthlyTrends(issues), [issues]);
  const priorityData = useMemo(() => getPriorityDistribution(issues), [issues]);
  const recentActivity = useMemo(() => getRecentActivity(issues, 5), [issues]);

  const hasIssues = metrics.total > 0;

  const summaryCards = useMemo(
    () => [
      {
        id: 'total',
        label: 'Total Complaints',
        count: metrics.total,
        helperText: 'All logged city issues',
        tone: 'blue',
        icon: getSummaryIcon('total'),
      },
      {
        id: 'pending',
        label: 'Pending Complaints',
        count: metrics.pending,
        helperText: 'Awaiting crew assignment',
        tone: 'amber',
        icon: getSummaryIcon('pending'),
      },
      {
        id: 'progress',
        label: 'In Progress Complaints',
        count: metrics.inProgress,
        helperText: 'Currently under repair',
        tone: 'sky',
        icon: getSummaryIcon('progress'),
      },
      {
        id: 'resolved',
        label: 'Resolved Complaints',
        count: metrics.resolved,
        helperText: 'Completed & closed',
        tone: 'green',
        icon: getSummaryIcon('resolved'),
      },
      {
        id: 'rate',
        label: 'Resolution Rate',
        count: `${metrics.resolutionRate}%`,
        helperText:
          metrics.total === 0
            ? 'No complaints recorded yet'
            : `${metrics.resolved} of ${metrics.total} resolved`,
        tone: 'blue',
        icon: getSummaryIcon('rate'),
      },
    ],
    [metrics]
  );

  return (
    <section className="analytics-section" aria-label="Admin Analytics Dashboard">
      {/* Header Bar */}
      <div className="analytics-header-bar">
        <div>
          <h2 className="section-title">City Performance &amp; Analytics</h2>
          <p className="section-subtitle">
            Live breakdown calculated from all {metrics.total} complaints in CivicPulse
          </p>
        </div>

        <div className="map-header-actions">
          <button type="button" className="secondary-btn" onClick={onBackToDashboard}>
            Back to Dashboard
          </button>
          <button type="button" className="primary-btn" onClick={onNavigateToIssues}>
            Manage All Issues
          </button>
        </div>
      </div>

      {/* 5 Summary Cards */}
      <div className="analytics-summary-grid">
        {summaryCards.map((card) => (
          <StatCard
            key={card.id}
            label={card.label}
            count={card.count}
            helperText={card.helperText}
            tone={card.tone}
            icon={card.icon}
          />
        ))}
      </div>

      {!hasIssues ? (
        <div className="management-card empty-state">
          <p className="empty-state-title">No complaints available to analyze</p>
          <p className="empty-state-text">
            Once citizens submit civic complaints, charts and monthly trends will appear here automatically.
          </p>
          <button type="button" className="primary-btn" onClick={onNavigateToReport}>
            Report First Issue
          </button>
        </div>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="analytics-charts-grid">
            {/* 1. Category Distribution (Donut Chart) */}
            <AnalyticsChartCard
              title="Category Distribution"
              subtitle="Complaints grouped by issue category"
              isEmpty={categoryData.length === 0}
            >
              <ResponsiveContainer width="100%" height={300} minWidth={0}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="44%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </AnalyticsChartCard>

            {/* 2. Status Distribution (Bar Chart) */}
            <AnalyticsChartCard
              title="Status Distribution"
              subtitle="Pending, In Progress, and Resolved complaints"
              isEmpty={!hasIssues}
            >
              <ResponsiveContainer width="100%" height={280} minWidth={0}>
                <BarChart data={statusData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="count" name="Complaints" radius={[8, 8, 0, 0]} maxBarSize={56}>
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </AnalyticsChartCard>

            {/* 3. Monthly Reporting Trends (Bar Chart from actual reported dates) */}
            <AnalyticsChartCard
              title="Monthly Reporting Trends"
              subtitle="Complaints reported per month based on complaint dates"
              isEmpty={monthlyData.length === 0}
              emptyMessage="No valid complaint dates found."
            >
              <ResponsiveContainer width="100%" height={280} minWidth={0}>
                <BarChart data={monthlyData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    interval="preserveStartEnd"
                    minTickGap={14}
                    tick={{ fill: '#475569', fontSize: 12 }}
                  />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip cursor={{ fill: '#eff6ff' }} />
                  <Bar
                    dataKey="count"
                    name="Reported Issues"
                    fill="#2563eb"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </AnalyticsChartCard>

            {/* 4. Priority Analysis (Bar Chart) */}
            <AnalyticsChartCard
              title="Priority Analysis"
              subtitle="Distribution of Low, Medium, and High priority issues"
              isEmpty={!hasIssues}
            >
              <ResponsiveContainer width="100%" height={280} minWidth={0}>
                <BarChart data={priorityData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} />
                  <Bar dataKey="count" name="Complaints" radius={[8, 8, 0, 0]} maxBarSize={56}>
                    {priorityData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </AnalyticsChartCard>
          </div>

          {/* Recent Activity Section */}
          <article className="analytics-card recent-activity-card">
            <div className="analytics-activity-header">
              <div>
                <h3 className="analytics-card-title">Recent Activity</h3>
                <p className="analytics-card-subtitle">
                  Latest reported or updated civic complaints
                </p>
              </div>
              <button type="button" className="text-link-btn" onClick={onNavigateToIssues}>
                View all issues →
              </button>
            </div>

            <ul className="activity-list">
              {recentActivity.map((issue) => {
                const status = issue.status || 'Pending';
                const statusClass = STATUS_BADGE_MAP[status] || 'badge-pending';
                const priority = issue.priority || 'Medium';

                return (
                  <li key={issue.id} className="activity-item">
                    <div className="activity-main">
                      <div className="activity-meta">
                        <span className="issue-id">{issue.id}</span>
                        <span className="activity-category">{issue.category || 'Other'}</span>
                        <span className="activity-date">
                          {issue.updatedAt ? `Updated · Reported ${issue.date}` : issue.date}
                        </span>
                      </div>
                      <p className="activity-title">{issue.title || 'Untitled Complaint'}</p>
                    </div>

                    <div className="activity-badges">
                      <span className="activity-priority">{priority}</span>
                      <span className={`status-badge ${statusClass}`}>{status}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>
        </>
      )}
    </section>
  );
}
