// App.jsx is the root component that holds shared application state
// (issues list, active page, and notification banner) and coordinates child components.

import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import AlertBanner from './components/AlertBanner';
import SummaryCards from './components/SummaryCards';
import RecentIssues from './components/RecentIssues';
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from './data/issueConstants';
import { sampleIssues } from './data/sampleIssues';
import './styles/dashboard.css';

// Lazy-load secondary pages so Leaflet and Recharts load only when needed
const ReportIssue = lazy(() => import('./components/ReportIssue'));
const AllIssues = lazy(() => import('./components/AllIssues'));
const MapView = lazy(() => import('./components/MapView'));
const AdminAnalytics = lazy(() => import('./components/AdminAnalytics'));

// Consistent key used to store and retrieve complaints in browser LocalStorage
const STORAGE_KEY = 'civicpulse_issues';

// Page titles and subtitles shown in the TopNavbar depending on which link is active
const PAGE_META = {
  dashboard: {
    title: 'City Operations Dashboard',
    subtitle: 'Real-time overview of citizen-reported civic issues',
  },
  report: {
    title: 'Report an Issue',
    subtitle: 'Log a new civic complaint for city inspection and resolution',
  },
  issues: {
    title: 'All Issues',
    subtitle: 'Search, filter, update status, edit, or delete reported complaints',
  },
  map: {
    title: 'City Map View',
    subtitle: 'Interactive OpenStreetMap view of pinned civic complaints',
  },
  analytics: {
    title: 'Admin Analytics',
    subtitle: 'City-wide complaint metrics, trends, and performance charts',
  },
};

// Normalize any issue record so missing or malformed LocalStorage data never crashes the UI
function sanitizeIssue(item, index) {
  if (!item || typeof item !== 'object') return null;

  const lat =
    typeof item.latitude === 'number' && Number.isFinite(item.latitude)
      ? item.latitude
      : null;
  const lng =
    typeof item.longitude === 'number' && Number.isFinite(item.longitude)
      ? item.longitude
      : null;

  const validCoords =
    lat !== null &&
    lng !== null &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180;

  return {
    ...item,
    id: String(item.id || `CP-${1001 + index}`),
    title: String(item.title || 'Untitled Complaint'),
    description: typeof item.description === 'string' ? item.description : '',
    category: String(item.category || 'Other'),
    location: String(item.location || 'Location not specified'),
    priority: PRIORITY_OPTIONS.includes(item.priority) ? item.priority : 'Medium',
    status: STATUS_OPTIONS.includes(item.status) ? item.status : 'Pending',
    date: String(item.date || 'Dec 01, 2026'),
    photo: typeof item.photo === 'string' ? item.photo : '',
    latitude: validCoords ? lat : null,
    longitude: validCoords ? lng : null,
  };
}

function sanitizeIssuesList(list) {
  return list.map(sanitizeIssue).filter(Boolean);
}

// Load saved issues from LocalStorage once when the app starts.
// If LocalStorage is empty or contains invalid JSON, safely fall back to sampleIssues.
function loadSavedIssuesState() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (!savedData) {
      return { issues: sampleIssues, storageError: '' };
    }

    const parsedData = JSON.parse(savedData);
    if (Array.isArray(parsedData)) {
      return { issues: sanitizeIssuesList(parsedData), storageError: '' };
    }

    return {
      issues: sampleIssues,
      storageError: 'Saved complaint data had an unexpected format. Loaded default sample issues.',
    };
  } catch (error) {
    console.error('Could not parse saved issues from LocalStorage:', error);
    return {
      issues: sampleIssues,
      storageError: 'Could not read saved complaints from browser storage. Loaded default sample issues.',
    };
  }
}

// Helper to create the next unique CP-XXXX ID based on existing issues
function generateUniqueIssueId(existingIssues) {
  const maxNumber = existingIssues.reduce((highest, issue) => {
    const numericPart = Number.parseInt(String(issue?.id || '').replace('CP-', ''), 10);
    return Number.isNaN(numericPart) ? highest : Math.max(highest, numericPart);
  }, 1000);

  return `CP-${maxNumber + 1}`;
}

function PageLoadingFallback() {
  return (
    <div className="management-card loading-state" role="status" aria-live="polite">
      <span className="loading-spinner" aria-hidden="true" />
      <p>Loading section...</p>
    </div>
  );
}

export default function App() {
  const [initialState] = useState(loadSavedIssuesState);
  const [issues, setIssues] = useState(initialState.issues);
  const [activePage, setActivePage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Unified banner notification for success and error messages
  const [notification, setNotification] = useState(() =>
    initialState.storageError
      ? { type: 'error', message: initialState.storageError }
      : { type: 'success', message: '' }
  );

  // Persist issue changes directly when actions occur and surface storage quota errors
  const persistIssues = useCallback((nextIssues) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextIssues));
      return true;
    } catch (error) {
      console.error('Could not save issues to LocalStorage:', error);
      setNotification({
        type: 'error',
        message:
          'Changes could not be saved to browser storage (storage quota may be full). Try removing large photos.',
      });
      return false;
    }
  }, []);

  // Ensure initial sample issues are written once on startup when LocalStorage is empty
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
      }
    } catch {
      // Initial read/quota errors are already surfaced by state/persistIssues
    }
  }, [issues]);

  // Synchronize changes if another browser tab modifies civicpulse_issues
  useEffect(() => {
    function handleStorageSync(event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        if (Array.isArray(parsed)) {
          setIssues(sanitizeIssuesList(parsed));
        }
      } catch {
        // Ignore invalid cross-tab updates
      }
    }

    window.addEventListener('storage', handleStorageSync);
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const currentMeta = PAGE_META[activePage] || PAGE_META.dashboard;

  const handleSelectPage = useCallback((pageId) => {
    setActivePage(pageId);
    if (pageId === 'report') {
      setNotification((prev) =>
        prev.type === 'success' ? { type: 'success', message: '' } : prev
      );
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const dismissNotification = useCallback(() => {
    setNotification({ type: 'success', message: '' });
  }, []);

  // Called by ReportIssue when the form passes validation and is submitted
  const handleAddIssue = useCallback(
    (newIssueData) => {
      const todayFormatted = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });

      const newId = generateUniqueIssueId(issues);
      const newIssue = {
        id: newId,
        title: newIssueData.title,
        description: newIssueData.description,
        category: newIssueData.category,
        location: newIssueData.location,
        priority: newIssueData.priority,
        photo: newIssueData.photo,
        latitude:
          typeof newIssueData.latitude === 'number' ? newIssueData.latitude : null,
        longitude:
          typeof newIssueData.longitude === 'number' ? newIssueData.longitude : null,
        date: todayFormatted,
        status: 'Pending',
      };

      const nextIssues = [newIssue, ...issues];
      setIssues(nextIssues);
      if (persistIssues(nextIssues)) {
        setNotification({
          type: 'success',
          message: `Complaint ${newId} submitted successfully and added to Pending issues.`,
        });
      }
      setActivePage('dashboard');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [issues, persistIssues]
  );

  // Update an edited complaint while preserving its ID, date, status, coordinates, and photo
  const handleUpdateIssue = useCallback(
    (updatedIssue) => {
      const updatedWithTimestamp = {
        ...updatedIssue,
        updatedAt: new Date().toISOString(),
      };

      const nextIssues = issues.map((issue) =>
        issue.id === updatedIssue.id ? updatedWithTimestamp : issue
      );
      setIssues(nextIssues);
      return persistIssues(nextIssues);
    },
    [issues, persistIssues]
  );

  // Remove a deleted complaint from React state and LocalStorage
  const handleDeleteIssue = useCallback(
    (issueId) => {
      const nextIssues = issues.filter((issue) => issue.id !== issueId);
      setIssues(nextIssues);
      return persistIssues(nextIssues);
    },
    [issues, persistIssues]
  );

  // Update only the status of a specific complaint
  const handleStatusChange = useCallback(
    (issueId, newStatus) => {
      const nextIssues = issues.map((issue) =>
        issue.id === issueId
          ? { ...issue, status: newStatus, updatedAt: new Date().toISOString() }
          : issue
      );
      setIssues(nextIssues);
      return persistIssues(nextIssues);
    },
    [issues, persistIssues]
  );

  return (
    <div className="app-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Left Navigation Sidebar */}
      <Sidebar
        activePage={activePage}
        onSelectPage={handleSelectPage}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Right Main Area: Top Navbar + Page Content */}
      <div className="main-wrapper">
        <TopNavbar
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          onOpenMenu={() => setIsSidebarOpen(true)}
        />

        <main id="main-content" tabIndex={-1} className="main-content">
          {notification.message &&
            (activePage === 'dashboard' || notification.type === 'error') && (
              <AlertBanner
                type={notification.type}
                message={notification.message}
                onDismiss={dismissNotification}
              />
            )}

          {activePage === 'dashboard' && (
            <>
              <SummaryCards issues={issues} />
              <RecentIssues
                issues={issues}
                onNavigateToReport={() => handleSelectPage('report')}
              />
            </>
          )}

          <Suspense fallback={<PageLoadingFallback />}>
            {activePage === 'report' && (
              <ReportIssue
                onAddIssue={handleAddIssue}
                onCancel={() => handleSelectPage('dashboard')}
              />
            )}

            {activePage === 'issues' && (
              <AllIssues
                issues={issues}
                onUpdateIssue={handleUpdateIssue}
                onDeleteIssue={handleDeleteIssue}
                onStatusChange={handleStatusChange}
                onNavigateToReport={() => handleSelectPage('report')}
              />
            )}

            {activePage === 'map' && (
              <MapView
                issues={issues}
                onBackToDashboard={() => handleSelectPage('dashboard')}
                onNavigateToReport={() => handleSelectPage('report')}
                onNavigateToIssues={() => handleSelectPage('issues')}
              />
            )}

            {activePage === 'analytics' && (
              <AdminAnalytics
                issues={issues}
                onBackToDashboard={() => handleSelectPage('dashboard')}
                onNavigateToIssues={() => handleSelectPage('issues')}
                onNavigateToReport={() => handleSelectPage('report')}
              />
            )}
          </Suspense>
        </main>
      </div>
    </div>
  );
}
