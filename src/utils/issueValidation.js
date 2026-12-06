// Shared validation helpers for complaint forms, image uploads, and coordinates.

import { PRIORITY_OPTIONS } from '../data/issueConstants';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB keeps LocalStorage persistence reliable

// Validate core complaint fields (used by both ReportIssue and EditIssueModal)
export function validateIssueForm(formData) {
  const errors = {};
  const title = String(formData?.title || '').trim();
  const category = String(formData?.category || '').trim();
  const location = String(formData?.location || '').trim();
  const priority = String(formData?.priority || '').trim();
  const description = String(formData?.description || '').trim();

  if (!title) {
    errors.title = 'Issue title is required.';
  } else if (title.length < 5) {
    errors.title = 'Issue title should be at least 5 characters.';
  } else if (title.length > 120) {
    errors.title = 'Issue title must be 120 characters or fewer.';
  }

  if (!category) {
    errors.category = 'Please choose an issue category.';
  }

  if (!location) {
    errors.location = 'Location is required so crews can find the issue.';
  } else if (location.length < 3) {
    errors.location = 'Location should be at least 3 characters.';
  } else if (location.length > 150) {
    errors.location = 'Location must be 150 characters or fewer.';
  }

  if (!priority || !PRIORITY_OPTIONS.includes(priority)) {
    errors.priority = 'Please select a priority level.';
  }

  if (!description) {
    errors.description = 'Detailed description is required.';
  } else if (description.length < 10) {
    errors.description = 'Please provide at least 10 characters describing the issue.';
  } else if (description.length > 1000) {
    errors.description = 'Detailed description must be 1000 characters or fewer.';
  }

  return errors;
}

// Validate uploaded image file type and size before reading as Data URL
export function validateImageFile(file) {
  if (!file) {
    return 'No image file was selected.';
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Please upload a valid JPG, PNG, WebP, or GIF image.';
  }

  if (file.size <= 0) {
    return 'Selected image file appears to be empty.';
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image size must be 2 MB or smaller.';
  }

  return '';
}

function parseCoordinateValue(value) {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

// Validate optional latitude/longitude coordinates (supports strings from inputs or numbers)
export function validateCoordinates(latitude, longitude) {
  const lat = parseCoordinateValue(latitude);
  const lng = parseCoordinateValue(longitude);

  const hasLat = lat !== null;
  const hasLng = lng !== null;

  // Coordinates are optional if neither is provided
  if (!hasLat && !hasLng) {
    return '';
  }

  if (hasLat !== hasLng) {
    return 'Both latitude and longitude must be provided together.';
  }

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return 'Coordinates must be valid decimal numbers (for example, 40.7128 and -74.0060).';
  }

  if (lat < -90 || lat > 90) {
    return 'Latitude must be between -90 and 90 degrees.';
  }

  if (lng < -180 || lng > 180) {
    return 'Longitude must be between -180 and 180 degrees.';
  }

  return '';
}

// Convert validated coordinate inputs into clean numbers (or null when empty)
export function parseCoordinatePair(latitude, longitude) {
  if (validateCoordinates(latitude, longitude)) {
    return { latitude: null, longitude: null };
  }

  const lat = parseCoordinateValue(latitude);
  const lng = parseCoordinateValue(longitude);

  if (lat === null || lng === null) {
    return { latitude: null, longitude: null };
  }

  return {
    latitude: Number(lat.toFixed(6)),
    longitude: Number(lng.toFixed(6)),
  };
}
