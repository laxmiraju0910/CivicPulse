// LocationPickerMap lets users click on OpenStreetMap, drag the pin,
// or jump to detected/entered coordinates to set latitude and longitude.

import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  OSM_TILE_URL,
  OSM_ATTRIBUTION,
  createPickerMarkerIcon,
  hasValidCoordinates,
} from '../utils/mapHelpers';

// Listens for clicks anywhere on the map to place or move the pin
function MapClickHandler({ onSelectLocation }) {
  useMapEvents({
    click(event) {
      const lat = Number(event.latlng.lat.toFixed(6));
      const lng = Number(event.latlng.lng.toFixed(6));
      onSelectLocation(lat, lng);
    },
  });

  return null;
}

// Automatically centers and zooms the map when GPS or coordinate updates request recentering
function MapCenterUpdater({ latitude, longitude, recenterCount }) {
  const map = useMap();

  useEffect(() => {
    if (
      recenterCount > 0 &&
      hasValidCoordinates({ latitude, longitude })
    ) {
      map.setView([latitude, longitude], 16, { animate: true });
    }
  }, [map, latitude, longitude, recenterCount]);

  return null;
}

// Ensures Leaflet recalculates container dimensions after mount and viewport resizes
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

export default function LocationPickerMap({
  latitude,
  longitude,
  recenterCount,
  onSelectLocation,
}) {
  const hasCoordinates = hasValidCoordinates({ latitude, longitude });
  const markerIcon = useMemo(() => createPickerMarkerIcon(), []);

  return (
    <div className="picker-map-wrapper">
      <MapContainer
        center={hasCoordinates ? [latitude, longitude] : DEFAULT_MAP_CENTER}
        zoom={DEFAULT_MAP_ZOOM}
        scrollWheelZoom={true}
        className="picker-map-container"
      >
        <TileLayer url={OSM_TILE_URL} attribution={OSM_ATTRIBUTION} />
        <MapResizeHandler />
        <MapClickHandler onSelectLocation={onSelectLocation} />
        <MapCenterUpdater
          latitude={latitude}
          longitude={longitude}
          recenterCount={recenterCount}
        />

        {hasCoordinates && (
          <Marker
            position={[latitude, longitude]}
            icon={markerIcon}
            draggable={true}
            eventHandlers={{
              dragend(event) {
                const position = event.target.getLatLng();
                const lat = Number(position.lat.toFixed(6));
                const lng = Number(position.lng.toFixed(6));
                onSelectLocation(lat, lng);
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
