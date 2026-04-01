import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation } from 'lucide-react';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '../utils/helpers';

// Fix default Leaflet icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/**
 * Create a custom colored circle marker icon for delivery points
 * @param {string} color - CSS color string
 * @param {string|number} label - Label to display in center
 * @param {boolean} isStart - Whether this is the start/depot point
 */
function createCustomIcon(color, label, isStart = false) {
  const size = isStart ? 36 : 30;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" 
        fill="${color}" 
        stroke="white" 
        stroke-width="2.5"
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.5))"
      />
      ${isStart
        ? `<text x="${size / 2}" y="${size / 2 + 4}" text-anchor="middle" font-size="12" font-weight="bold" fill="white" font-family="Inter,sans-serif">D</text>`
        : `<text x="${size / 2}" y="${size / 2 + 4}" text-anchor="middle" font-size="10" font-weight="bold" fill="white" font-family="Inter,sans-serif">${label}</text>`
      }
    </svg>`;
  return L.divIcon({
    html: svg,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    className: '',
  });
}

/**
 * MapClickHandler - Inner component that handles map click events
 * Must be inside the MapContainer to use useMapEvents
 */
function MapClickHandler({ onAddPoint }) {
  useMapEvents({
    click(e) {
      onAddPoint({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

/**
 * MapView Component
 * 
 * Renders the interactive Leaflet map with:
 * - Click-to-add delivery points
 * - Draggable markers
 * - Initial (random) route overlay
 * - Optimized route overlay (from GA)
 * - Dark tile layer for consistent dark theme
 */
export default function MapView({
  points,
  bestRoute,
  initialRoute,
  onAddPoint,
  onMovePoint,
  onRemovePoint,
}) {
  const mapRef = useRef(null);

  // Build route polyline coordinates from an index route
  function buildRouteCoords(route, pts) {
    if (!route || route.length === 0) return [];
    const coords = route.map((i) => [pts[i].lat, pts[i].lng]);
    // Close the loop
    coords.push([pts[route[0]].lat, pts[route[0]].lng]);
    return coords;
  }

  const initialCoords = buildRouteCoords(initialRoute, points);
  const optimizedCoords = buildRouteCoords(bestRoute, points);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-dark-500/30 glass-card">
      {/* Map Info Overlay */}
      <div className="absolute top-3 left-3 z-[1000] flex flex-col gap-2">
        {/* Legend */}
        <div className="glass-card px-3 py-2 space-y-1.5">
          <p className="text-[10px] text-dark-400 uppercase tracking-wider font-medium mb-1">Route Legend</p>
          {initialCoords.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-5 h-0.5 rounded-full" style={{ background: 'rgba(255,200,0,0.7)', border: '1px dashed rgba(255,200,0,0.9)' }} />
              <span className="text-[10px] text-dark-300">Initial Route</span>
            </div>
          )}
          {optimizedCoords.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="w-5 h-1 rounded-full" style={{ background: 'linear-gradient(90deg, #6c5ce7, #00d2ff)' }} />
              <span className="text-[10px] text-dark-300">Optimized Route</span>
            </div>
          )}
        </div>
      </div>

      {/* Click instruction */}
      {points.length === 0 && (
        <div className="absolute inset-0 z-[999] flex items-center justify-center pointer-events-none">
          <div className="glass-card px-6 py-4 text-center border border-accent-primary/20">
            <MapPin size={32} className="text-accent-primary mx-auto mb-2 opacity-70" />
            <p className="text-sm font-medium text-dark-200">Click on the map to add delivery points</p>
            <p className="text-xs text-dark-400 mt-1">Or use "Demo Data" to load sample locations</p>
          </div>
        </div>
      )}

      <MapContainer
        ref={mapRef}
        center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
        zoom={DEFAULT_ZOOM}
        className="w-full h-full"
        style={{ minHeight: '100%' }}
      >
        {/* Dark tile layer using CartoDB dark matter */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          maxZoom={19}
        />

        {/* Map click handler */}
        <MapClickHandler onAddPoint={onAddPoint} />

        {/* Initial route - dashed yellow line */}
        {initialCoords.length > 1 && !bestRoute && (
          <Polyline
            positions={initialCoords}
            pathOptions={{
              color: '#ffd700',
              weight: 2,
              opacity: 0.55,
              dashArray: '8, 6',
            }}
          />
        )}

        {/* Optimized route - solid gradient-style purple/blue line */}
        {optimizedCoords.length > 1 && (
          <Polyline
            positions={optimizedCoords}
            pathOptions={{
              color: '#6c5ce7',
              weight: 3.5,
              opacity: 0.95,
            }}
          />
        )}

        {/* Delivery point markers */}
        {points.map((point, index) => (
          <Marker
            key={point.id}
            position={[point.lat, point.lng]}
            icon={createCustomIcon(
              index === 0 ? '#e17055' : '#6c5ce7',
              index + 1,
              index === 0
            )}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const latlng = e.target.getLatLng();
                onMovePoint(point.id, { lat: latlng.lat, lng: latlng.lng });
              },
            }}
          >
            <Popup>
              <div className="text-center py-1">
                <p className="font-semibold text-dark-100 text-sm">
                  {index === 0 ? '🏪 Depot / Start' : `📦 Stop #${index}`}
                </p>
                <p className="text-dark-300 text-xs mt-1">
                  {point.name || `${point.lat.toFixed(4)}, ${point.lng.toFixed(4)}`}
                </p>
                <button
                  onClick={() => onRemovePoint(point.id)}
                  className="mt-2 text-xs text-danger hover:underline"
                >
                  Remove Point
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
