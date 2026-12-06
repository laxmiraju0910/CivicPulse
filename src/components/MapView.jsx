// MapView renders an interactive Leaflet + OpenStreetMap view of all civic complaints
// that have valid latitude and longitude coordinates.

import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import {
  CATEGORY_OPTIONS,
  STATUS_OPTIONS,
  STATUS_BADGE_MAP,
} from '../data/issueConstants';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  OSM_TILE_URL,
  OSM_ATTRIBUTION,
  STATUS_MARKER_COLORS,
  hasValidCoordinates,
  createStatusMarkerIcon,
} from '../utils/mapHelpers';
import IssueDetailsModal from './IssueDetailsModal';

// Child component inside MapContainer that resets center & zoom when triggered
function MapResetController({ resetCount }) {
  const map = useMap();

  useEffect(() => {
    if (resetCount > 0) {
      map.setView(DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, { animate: true });
    }
  }, [map, resetCount]);

  return null;
}

// Ensures Leaflet recalculates container size on mount and viewport resize
function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 100);

    function handleResize() {
      map.invalidateSize();
    }

    window.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [map]);

  return null;
}

export default function MapView({
  issues,
  onBackToDashboard,
  onNavigateToReport,
  onNavigateToIssues,
}) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [resetCount, setResetCount] = useState(0);
  const [selectedIssue, setSelectedIssue] = useState(null);

  const safeIssues = useMemo(
    () => (Array.isArray(issues) ? issues.filter((item) => item && typeof item === 'object') : []),
    [issues]
  );

  // Build unique category list so both new and legacy sample categories can be filtered
  const allCategories = useMemo(
    () =>
      Array.from(
        new Set([
          ...CATEGORY_OPTIONS,
          ...safeIssues.map((item) => item.category).filter(Boolean),
        ])
      ),
    [safeIssues]
  );

  // Pre-build the 3 status icons once instead of recreating them on every render
  const statusIcons = useMemo(
    () => ({
      Pending: createStatusMarkerIcon('Pending'),
      'In Progress': createStatusMarkerIcon('In Progress'),
      Resolved: createStatusMarkerIcon('Resolved'),
    }),
    []
  );

  // Filter complaints by Category and Status, then keep only those with valid coordinates
  const matchingIssues = useMemo(() => {
    return safeIssues.filter((issue) => {
      const matchesCategory =
        categoryFilter === 'All' || issue.category === categoryFilter;
      const matchesStatus =
        statusFilter === 'All' || issue.status === statusFilter;
      return matchesCategory && matchesStatus;
    });
  }, [safeIssues, categoryFilter, statusFilter]);

  const mappableIssues = useMemo(
    () => matchingIssues.filter(hasValidCoordinates),
    [matchingIssues]
  );
  const unmappedCount = matchingIssues.length - mappableIssues.length;

  function handleResetView() {
    setResetCount((prev) => prev + 1);
  }

  function handleResetFilters() {
    setCategoryFilter('All');
    setStatusFilter('All');
  }

  return (
    <section className="map-view-section" aria-label="Interactive City Map">
      <div className="management-card">
        {/* Top Header */}
        <div className="management-header">
          <div>
            <h2 className="section-title">Interactive City Map</h2>
            <p className="section-subtitle">
              Showing {mappableIssues.length} mapped{' '}
              {mappableIssues.length === 1 ? 'complaint' : 'complaints'}
              {unmappedCount > 0
                ? ` (${unmappedCount} without map coordinates listed in All Issues)`
                : ''}
            </p>
          </div>

          <div className="map-header-actions">
            <button type="button" className="secondary-btn" onClick={onBackToDashboard}>
              Back to Dashboard
            </button>
            <button type="button" className="primary-btn" onClick={onNavigateToReport}>
              + Pin New Issue
            </button>
          </div>
        </div>

        {/* Map Filter & Reset Controls */}
        <div className="map-toolbar">
          <div className="map-filter-controls">
            <div>
              <label htmlFor="map-filter-category" className="sr-only">
                Filter map markers by category
              </label>
              <select
                id="map-filter-category"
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
              <label htmlFor="map-filter-status" className="sr-only">
                Filter map markers by status
              </label>
              <select
                id="map-filter-status"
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

            {(categoryFilter !== 'All' || statusFilter !== 'All') && (
              <button
                type="button"
                className="secondary-btn"
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            )}
          </div>

          <button type="button" className="secondary-btn" onClick={handleResetView}>
            Reset Map View
          </button>
        </div>

        {/* Helpful message when no matching issues have coordinates */}
        {mappableIssues.length === 0 && (
          <div className="map-info-banner" role="status">
            <span>
              No complaints with GPS coordinates match the current filters. Submit a complaint on
              <strong> Report Issue</strong> and click the map to pin its location.
            </span>
          </div>
        )}

        {/* Leaflet + OpenStreetMap Canvas */}
        <div className="city-map-wrapper">
          <MapContainer
            center={DEFAULT_MAP_CENTER}
            zoom={DEFAULT_MAP_ZOOM}
            scrollWheelZoom={true}
            className="city-map-container"
          >
            <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
            <MapResizeHandler />
            <MapResetController resetCount={resetCount} />

            {mappableIssues.map((issue) => {
              const priority = issue.priority || 'Medium';
              const status = issue.status || 'Pending';
              const statusBadgeClass =
                STATUS_BADGE_MAP[status] || 'badge-pending';

              return (
                <Marker
                  key={issue.id}
                  position={[issue.latitude, issue.longitude]}
                  icon={statusIcons[status] || statusIcons.Pending}
                >
                  <Popup className="civic-map-popup">
                    <div className="map-popup-content">
                      <div className="map-popup-top">
                        <span className="issue-id">{issue.id}</span>
                        <span className={`status-badge ${statusBadgeClass}`}>
                          {status}
                        </span>
                      </div>

                      <h3 className="map-popup-title">{issue.title || 'Untitled Complaint'}</h3>

                      <dl className="map-popup-meta">
                        <div>
                          <dt>Category:</dt>
                          <dd>{issue.category || 'Other'}</dd>
                        </div>
                        <div>
                          <dt>Location:</dt>
                          <dd>{issue.location || 'Not specified'}</dd>
                        </div>
                        <div>
                          <dt>Priority:</dt>
                          <dd>{priority}</dd>
                        </div>
                      </dl>

                      <button
                        type="button"
                        className="primary-btn map-popup-btn"
                        onClick={() => setSelectedIssue(issue)}
                      >
                        View Full Details
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {/* Map Legend */}
        <div className="map-legend" aria-label="Map Marker Color Legend">
          <span className="legend-heading">Marker Legend:</span>
          {STATUS_OPTIONS.map((status) => (
            <div key={status} className="legend-item">
              <span
                className="legend-dot"
                style={{ backgroundColor: STATUS_MARKER_COLORS[status] }}
                aria-hidden="true"
              />
              <span>{status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Full Complaint Details Modal opened from Marker Popup */}
      {selectedIssue && (
        <IssueDetailsModal
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onManageIssues={() => {
            setSelectedIssue(null);
            onNavigateToIssues();
          }}
        />
      )}
    </section>
  );
}
