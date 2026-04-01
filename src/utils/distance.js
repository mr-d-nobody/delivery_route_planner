/**
 * Distance Utility Functions
 * 
 * Uses the Haversine formula to calculate real-world distances
 * between GPS coordinates on the Earth's surface.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Convert degrees to radians
 * @param {number} deg - Angle in degrees
 * @returns {number} Angle in radians
 */
function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Calculate the Haversine distance between two GPS coordinates
 * This gives the great-circle distance between two points on a sphere
 * 
 * @param {Object} point1 - First point with lat/lng
 * @param {Object} point2 - Second point with lat/lng
 * @returns {number} Distance in kilometers
 */
export function haversineDistance(point1, point2) {
  const dLat = toRadians(point2.lat - point1.lat);
  const dLng = toRadians(point2.lng - point1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(point1.lat)) *
    Math.cos(toRadians(point2.lat)) *
    Math.sin(dLng / 2) *
    Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Calculate the total distance of a route (sequence of delivery points)
 * The route forms a complete loop (returns to starting point)
 * 
 * @param {Array} route - Array of indices into the points array
 * @param {Array} points - Array of point objects with lat/lng
 * @returns {number} Total distance in kilometers
 */
export function totalRouteDistance(route, points) {
  let distance = 0;
  for (let i = 0; i < route.length - 1; i++) {
    distance += haversineDistance(points[route[i]], points[route[i + 1]]);
  }
  // Add distance from last point back to first (complete the loop)
  distance += haversineDistance(
    points[route[route.length - 1]],
    points[route[0]]
  );
  return distance;
}

/**
 * Estimate delivery time based on distance
 * Assumes average urban delivery speed of 30 km/h
 * Plus 3 minutes per stop for delivery
 * 
 * @param {number} distanceKm - Total distance in kilometers
 * @param {number} numStops - Number of delivery stops
 * @returns {Object} Estimated time breakdown
 */
export function estimateDeliveryTime(distanceKm, numStops) {
  const AVG_SPEED_KMH = 30; // Average urban delivery speed
  const STOP_TIME_MIN = 3;  // Minutes per delivery stop

  const drivingTimeHours = distanceKm / AVG_SPEED_KMH;
  const drivingTimeMinutes = drivingTimeHours * 60;
  const stopTimeMinutes = numStops * STOP_TIME_MIN;
  const totalMinutes = drivingTimeMinutes + stopTimeMinutes;

  return {
    drivingMinutes: Math.round(drivingTimeMinutes),
    stopMinutes: stopTimeMinutes,
    totalMinutes: Math.round(totalMinutes),
    formatted: formatTime(totalMinutes),
  };
}

/**
 * Format minutes into a human-readable time string
 * @param {number} minutes - Total minutes
 * @returns {string} Formatted time string (e.g., "1h 24m")
 */
function formatTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}
