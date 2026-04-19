// frontend/utils/distance.js
// ─────────────────────────────────────────────────────────────
// Haversine formula — calculates straight-line distance
// between two GPS coordinates in metres.
// Used by: geo-service.js
// ─────────────────────────────────────────────────────────────

const EARTH_RADIUS_M = 6_371_000; // Earth's mean radius in metres

/**
 * Calculate distance between two lat/lng points (in metres).
 * @param {{lat:number, lng:number}} pointA
 * @param {{lat:number, lng:number}} pointB
 * @returns {number} distance in metres
 */
export function getDistanceMetres(pointA, pointB) {
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(pointB.lat - pointA.lat);
  const dLng = toRad(pointB.lng - pointA.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(pointA.lat)) *
    Math.cos(toRad(pointB.lat)) *
    Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_M * c;
}

/**
 * Returns true if a point is within radius metres of a centre.
 * @param {{lat:number, lng:number}} point   - User's current position
 * @param {{lat:number, lng:number}} centre  - Task target location
 * @param {number}                   radius  - Geofence radius in metres
 * @returns {boolean}
 */
export function isInsideGeofence(point, centre, radius) {
  return getDistanceMetres(point, centre) <= radius;
}
