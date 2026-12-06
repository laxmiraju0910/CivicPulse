// Helper constants and functions for Leaflet + OpenStreetMap views.

import L from 'leaflet';

export const DEFAULT_MAP_CENTER = [40.7128, -74.006];
export const DEFAULT_MAP_ZOOM = 12;

export const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Color palette for status-based map markers
export const STATUS_MARKER_COLORS = {
  Pending: '#f59e0b',
  'In Progress': '#2563eb',
  Resolved: '#10b981',
};

// Safely check that an issue has valid numeric latitude and longitude coordinates
export function hasValidCoordinates(issue) {
  if (!issue) return false;

  const { latitude, longitude } = issue;
  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
}

// Create a crisp SVG map pin using Leaflet's divIcon so marker colors
// stay distinct and never break with bundler image paths.
function buildPinIcon(fillColor) {
  const svgMarkup = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="30" height="40">
      <path
        d="M16 1C8.27 1 2 7.27 2 15c0 10.5 14 25 14 25s14-14.5 14-25C30 7.27 23.73 1 16 1z"
        fill="${fillColor}"
        stroke="#ffffff"
        stroke-width="2.5"
      />
      <circle cx="16" cy="15" r="5.5" fill="#ffffff" />
    </svg>
  `;

  return L.divIcon({
    className: 'custom-map-pin',
    html: svgMarkup,
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });
}

export function createStatusMarkerIcon(status) {
  const color = STATUS_MARKER_COLORS[status] || STATUS_MARKER_COLORS.Pending;
  return buildPinIcon(color);
}

export function createPickerMarkerIcon() {
  return buildPinIcon('#1d4ed8');
}
