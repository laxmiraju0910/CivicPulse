// SummaryCards calculates the summary numbers from the issues prop
// and renders four reusable StatCard components in a responsive grid.

import { useMemo } from 'react';
import StatCard from './StatCard';
import { calculateSummaryMetrics } from '../utils/analyticsHelpers';
import { getSummaryIcon } from '../utils/summaryIcons';

export default function SummaryCards({ issues }) {
  const cards = useMemo(() => {
    const metrics = calculateSummaryMetrics(issues);

    return [
      {
        id: 'total',
        label: 'Total Issues',
        count: metrics.total,
        helperText: 'Reported across all city wards',
        tone: 'blue',
        icon: getSummaryIcon('total'),
      },
      {
        id: 'pending',
        label: 'Pending',
        count: metrics.pending,
        helperText: 'Awaiting initial review',
        tone: 'amber',
        icon: getSummaryIcon('pending'),
      },
      {
        id: 'progress',
        label: 'In Progress',
        count: metrics.inProgress,
        helperText: 'Assigned to field crews',
        tone: 'sky',
        icon: getSummaryIcon('progress'),
      },
      {
        id: 'resolved',
        label: 'Resolved',
        count: metrics.resolved,
        helperText: 'Completed & verified',
        tone: 'green',
        icon: getSummaryIcon('resolved'),
      },
    ];
  }, [issues]);

  return (
    <section className="summary-grid" aria-label="Issue Summary Statistics">
      {cards.map((card) => (
        <StatCard
          key={card.id}
          label={card.label}
          count={card.count}
          helperText={card.helperText}
          tone={card.tone}
          icon={card.icon}
        />
      ))}
    </section>
  );
}
