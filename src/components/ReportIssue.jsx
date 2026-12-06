// ReportIssue renders a controlled React form for submitting a new civic complaint.
// Props received from App.jsx:
// - onAddIssue: callback that adds the newly created issue to shared App state
// - onCancel: callback that navigates back to the Dashboard

import { useState, useRef } from 'react';
import { CATEGORY_OPTIONS, PRIORITY_OPTIONS } from '../data/issueConstants';
import {
  validateIssueForm,
  validateImageFile,
  validateCoordinates,
  parseCoordinatePair,
} from '../utils/issueValidation';
import AlertBanner from './AlertBanner';
import LocationPickerMap from './LocationPickerMap';

export default function ReportIssue({ onAddIssue, onCancel }) {
  // Controlled form state: React state holds the current value of every input
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    priority: 'Medium',
  });

  // Coordinate input strings (synced with map click/drag, GPS, or manual entry)
  const [coordInputs, setCoordInputs] = useState({
    latitude: '',
    longitude: '',
  });

  // Geolocation states for "Use My Current Location"
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [recenterCount, setRecenterCount] = useState(0);

  // Separate state for the optional uploaded photo preview (base64 Data URL)
  const [photoPreview, setPhotoPreview] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [isReadingPhoto, setIsReadingPhoto] = useState(false);

  // Stores field-level validation error messages and a form-level summary error
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef(null);
  const fieldRefs = useRef({});

  const parsedCoords = parseCoordinatePair(coordInputs.latitude, coordInputs.longitude);
  const hasPinnedCoordinates =
    parsedCoords.latitude !== null && parsedCoords.longitude !== null;

  // Update text, textarea, select, or radio inputs uniformly
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (formError) setFormError('');

    // Clear the error message for this field as soon as the user edits it
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  }

  // Handle manual latitude / longitude input edits
  function handleCoordInputChange(event) {
    const { name, value } = event.target;
    const nextCoords = { ...coordInputs, [name]: value };
    setCoordInputs(nextCoords);
    setGeoError('');
    if (formError) setFormError('');

    if (errors.coordinates) {
      const coordValidation = validateCoordinates(nextCoords.latitude, nextCoords.longitude);
      setErrors((prev) => ({ ...prev, coordinates: coordValidation }));
    }
  }

  function handleCoordInputBlur() {
    const coordError = validateCoordinates(coordInputs.latitude, coordInputs.longitude);
    setErrors((prev) => ({ ...prev, coordinates: coordError }));

    if (!coordError) {
      const parsed = parseCoordinatePair(coordInputs.latitude, coordInputs.longitude);
      if (parsed.latitude !== null && parsed.longitude !== null) {
        setRecenterCount((prev) => prev + 1);
      }
    }
  }

  // Handle photograph selection, validate type/size, and generate preview
  function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    // Reset input value so re-selecting the same file after error/removal works
    event.target.value = '';
    if (!file) return;

    const imageError = validateImageFile(file);
    if (imageError) {
      setErrors((prev) => ({ ...prev, photo: imageError }));
      return;
    }

    setIsReadingPhoto(true);
    setErrors((prev) => ({ ...prev, photo: '' }));

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(typeof reader.result === 'string' ? reader.result : '');
      setPhotoName(file.name);
      setIsReadingPhoto(false);
    };
    reader.onerror = () => {
      setIsReadingPhoto(false);
      setErrors((prev) => ({
        ...prev,
        photo: 'Could not read the selected image file. Please try another image.',
      }));
    };
    reader.readAsDataURL(file);
  }

  function handleRemovePhoto() {
    setPhotoPreview('');
    setPhotoName('');
    setErrors((prev) => ({ ...prev, photo: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  // Request a one-time GPS location ONLY when the user clicks "Use My Current Location"
  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setGeoError(
        'Geolocation is not supported by your browser. Please click the map or enter coordinates manually.'
      );
      return;
    }

    setIsLocating(true);
    setGeoError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));

        setCoordInputs({ latitude: String(lat), longitude: String(lng) });
        setErrors((prev) => ({ ...prev, coordinates: '' }));
        setRecenterCount((prev) => prev + 1);
        setIsLocating(false);
      },
      (error) => {
        setIsLocating(false);

        if (error.code === error.PERMISSION_DENIED) {
          setGeoError(
            'Location permission was denied. Allow browser location access or click the map to pin the spot manually.'
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setGeoError(
            'Your location information is currently unavailable. Please try again or pin the location manually on the map.'
          );
        } else if (error.code === error.TIMEOUT) {
          setGeoError(
            'Location request timed out. Please try again or click the map to set the coordinates.'
          );
        } else {
          setGeoError(
            'Unable to detect your current location. Please select the location on the map.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }

  function handleManualLocationSelect(lat, lng) {
    setCoordInputs({ latitude: String(lat), longitude: String(lng) });
    setGeoError('');
    setErrors((prev) => ({ ...prev, coordinates: '' }));
  }

  function handleClearCoordinates() {
    setCoordInputs({ latitude: '', longitude: '' });
    setGeoError('');
    setErrors((prev) => ({ ...prev, coordinates: '' }));
  }

  function focusFirstError(validationErrors) {
    const order = ['title', 'category', 'location', 'coordinates', 'description'];
    const firstKey = order.find((key) => validationErrors[key]);
    if (firstKey && fieldRefs.current[firstKey]) {
      fieldRefs.current[firstKey].focus();
    }
  }

  function handleSubmit(event) {
    // Prevent default browser page reload on form submit
    event.preventDefault();

    if (isReadingPhoto) {
      setFormError('Please wait for the uploaded photograph to finish loading.');
      return;
    }

    const validationErrors = validateIssueForm(formData);
    const coordError = validateCoordinates(coordInputs.latitude, coordInputs.longitude);
    if (coordError) {
      validationErrors.coordinates = coordError;
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setFormError('Please fix the highlighted fields before submitting the complaint.');
      focusFirstError(validationErrors);
      return;
    }

    setFormError('');

    // Pass the validated complaint data up to App.jsx
    onAddIssue({
      title: formData.title.trim(),
      description: formData.description.trim(),
      category: formData.category,
      location: formData.location.trim(),
      priority: formData.priority,
      photo: photoPreview,
      latitude: parsedCoords.latitude,
      longitude: parsedCoords.longitude,
    });
  }

  return (
    <section className="report-section" aria-label="Report a Civic Issue">
      <div className="report-card">
        <div className="report-card-header">
          <div>
            <h2 className="section-title">Submit a Civic Complaint</h2>
            <p className="section-subtitle">
              Provide accurate details so city maintenance teams can inspect and resolve the issue quickly.
            </p>
          </div>
          <button type="button" className="secondary-btn" onClick={onCancel}>
            Back to Dashboard
          </button>
        </div>

        <AlertBanner
          type="error"
          message={formError}
          onDismiss={() => setFormError('')}
        />

        {/* noValidate disables browser default tooltips so our custom React validation messages show */}
        <form className="report-form" onSubmit={handleSubmit} noValidate>
          {/* Issue Title */}
          <div className="form-group">
            <label htmlFor="issue-title" className="form-label">
              Issue Title <span className="required-mark">*</span>
            </label>
            <input
              ref={(el) => {
                fieldRefs.current.title = el;
              }}
              id="issue-title"
              name="title"
              type="text"
              className={`form-input ${errors.title ? 'form-input-error' : ''}`}
              placeholder="e.g., Deep pothole near Oakwood Avenue bus stop"
              value={formData.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'issue-title-error' : undefined}
            />
            {errors.title && (
              <p id="issue-title-error" className="field-error">
                {errors.title}
              </p>
            )}
          </div>

          {/* Category and Location in a 2-column row on desktop */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="issue-category" className="form-label">
                Category <span className="required-mark">*</span>
              </label>
              <select
                ref={(el) => {
                  fieldRefs.current.category = el;
                }}
                id="issue-category"
                name="category"
                className={`form-input ${errors.category ? 'form-input-error' : ''}`}
                value={formData.category}
                onChange={handleChange}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'issue-category-error' : undefined}
              >
                <option value="">Select a category</option>
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p id="issue-category-error" className="field-error">
                  {errors.category}
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="issue-location" className="form-label">
                Location <span className="required-mark">*</span>
              </label>
              <input
                ref={(el) => {
                  fieldRefs.current.location = el;
                }}
                id="issue-location"
                name="location"
                type="text"
                className={`form-input ${errors.location ? 'form-input-error' : ''}`}
                placeholder="e.g., 5th Main Street, Ward 2"
                value={formData.location}
                onChange={handleChange}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? 'issue-location-error' : undefined}
              />
              {errors.location && (
                <p id="issue-location-error" className="field-error">
                  {errors.location}
                </p>
              )}
            </div>
          </div>

          {/* Interactive Map Location Picker */}
          <div className="form-group">
            <div className="picker-label-row">
              <span className="form-label">
                Pin Exact Location on Map <span className="optional-label">(Optional)</span>
              </span>

              <div className="picker-actions">
                <button
                  type="button"
                  className="locate-btn"
                  onClick={handleUseCurrentLocation}
                  disabled={isLocating}
                >
                  {isLocating ? (
                    <>
                      <span className="btn-spinner" aria-hidden="true" />
                      <span>Detecting location...</span>
                    </>
                  ) : (
                    <span>📍 Use My Current Location</span>
                  )}
                </button>

                {(hasPinnedCoordinates ||
                  coordInputs.latitude.trim() !== '' ||
                  coordInputs.longitude.trim() !== '') && (
                  <button
                    type="button"
                    className="text-link-btn"
                    onClick={handleClearCoordinates}
                  >
                    Clear Pin
                  </button>
                )}
              </div>
            </div>

            <AlertBanner
              type="error"
              message={geoError}
              onDismiss={() => setGeoError('')}
            />

            <LocationPickerMap
              latitude={parsedCoords.latitude}
              longitude={parsedCoords.longitude}
              recenterCount={recenterCount}
              onSelectLocation={handleManualLocationSelect}
            />

            {/* Latitude and Longitude Fields (auto-filled by GPS/map or editable manually) */}
            <div className="form-row coordinates-row">
              <div className="form-group">
                <label htmlFor="issue-latitude" className="coord-label">
                  Latitude
                </label>
                <input
                  ref={(el) => {
                    fieldRefs.current.coordinates = el;
                  }}
                  id="issue-latitude"
                  name="latitude"
                  type="text"
                  inputMode="decimal"
                  className={`form-input coord-input ${errors.coordinates ? 'form-input-error' : ''}`}
                  value={coordInputs.latitude}
                  onChange={handleCoordInputChange}
                  onBlur={handleCoordInputBlur}
                  placeholder="e.g., 40.7128"
                  aria-invalid={Boolean(errors.coordinates)}
                  aria-describedby={errors.coordinates ? 'issue-coordinates-error' : undefined}
                />
              </div>

              <div className="form-group">
                <label htmlFor="issue-longitude" className="coord-label">
                  Longitude
                </label>
                <input
                  id="issue-longitude"
                  name="longitude"
                  type="text"
                  inputMode="decimal"
                  className={`form-input coord-input ${errors.coordinates ? 'form-input-error' : ''}`}
                  value={coordInputs.longitude}
                  onChange={handleCoordInputChange}
                  onBlur={handleCoordInputBlur}
                  placeholder="e.g., -74.0060"
                  aria-invalid={Boolean(errors.coordinates)}
                  aria-describedby={errors.coordinates ? 'issue-coordinates-error' : undefined}
                />
              </div>
            </div>

            {errors.coordinates && (
              <p id="issue-coordinates-error" className="field-error">
                {errors.coordinates}
              </p>
            )}

            <p className="picker-hint">
              Tip: Click anywhere on the map, drag the blue pin, or enter valid decimal coordinates (-90 to 90 lat, -180 to 180 lng).
            </p>
          </div>

          {/* Priority Radio Options */}
          <fieldset className="form-group form-fieldset">
            <legend className="form-label">
              Priority <span className="required-mark">*</span>
            </legend>
            <div className="priority-group">
              {PRIORITY_OPTIONS.map((level) => {
                const isSelected = formData.priority === level;
                return (
                  <label
                    key={level}
                    className={`priority-option priority-${level.toLowerCase()} ${
                      isSelected ? 'priority-option-active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={level}
                      checked={isSelected}
                      onChange={handleChange}
                    />
                    <span>{level}</span>
                  </label>
                );
              })}
            </div>
            {errors.priority && <p className="field-error">{errors.priority}</p>}
          </fieldset>

          {/* Detailed Description */}
          <div className="form-group">
            <label htmlFor="issue-description" className="form-label">
              Detailed Description <span className="required-mark">*</span>
            </label>
            <textarea
              ref={(el) => {
                fieldRefs.current.description = el;
              }}
              id="issue-description"
              name="description"
              rows="4"
              className={`form-input form-textarea ${errors.description ? 'form-input-error' : ''}`}
              placeholder="Describe the severity, nearby landmarks, and any safety hazards..."
              value={formData.description}
              onChange={handleChange}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'issue-description-error' : undefined}
            />
            {errors.description && (
              <p id="issue-description-error" className="field-error">
                {errors.description}
              </p>
            )}
          </div>

          {/* Photograph Upload with Preview */}
          <div className="form-group">
            <span id="photo-upload-label" className="form-label">
              Photograph Upload <span className="optional-label">(Optional)</span>
            </span>

            {!photoPreview ? (
              <label htmlFor="issue-photo" className="upload-dropzone">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="upload-title">
                  {isReadingPhoto ? 'Loading image preview...' : 'Click or press Enter to choose an image'}
                </span>
                <span className="upload-hint">JPG, PNG, WebP, or GIF up to 2 MB</span>
                <input
                  ref={fileInputRef}
                  id="issue-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="upload-input-hidden"
                  onChange={handlePhotoChange}
                  aria-labelledby="photo-upload-label"
                  aria-describedby={errors.photo ? 'issue-photo-error' : undefined}
                />
              </label>
            ) : (
              <div className="photo-preview-box">
                <img
                  src={photoPreview}
                  alt="Preview of uploaded civic issue"
                  className="photo-preview-img"
                />
                <div className="photo-preview-meta">
                  <span className="photo-filename">{photoName}</span>
                  <button
                    type="button"
                    className="remove-photo-btn"
                    onClick={handleRemovePhoto}
                  >
                    Remove Photo
                  </button>
                </div>
              </div>
            )}
            {errors.photo && (
              <p id="issue-photo-error" className="field-error">
                {errors.photo}
              </p>
            )}
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" className="secondary-btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={isReadingPhoto}>
              {isReadingPhoto ? 'Preparing Image...' : 'Submit Issue Report'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
