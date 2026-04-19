// common/types/location.js
// ─────────────────────────────────────────────────────────────
// LocationModel — represents a single geographic point.
// Used by: task.js, geo-service.js, distance.js
// ─────────────────────────────────────────────────────────────

/**
 * @typedef {Object} LocationModel
 * @property {number} lat         - Latitude  (-90  to  90)
 * @property {number} lng         - Longitude (-180 to 180)
 * @property {number|null} accuracy  - GPS accuracy in metres (nullable)
 * @property {number}      timestamp - Capture time (ms since epoch)
 */

/**
 * Creates a validated LocationModel.
 * @param {number}      lat
 * @param {number}      lng
 * @param {number|null} [accuracy]
 * @param {number}      [timestamp]
 * @returns {LocationModel}
 */
export function createLocation(lat, lng, accuracy = null, timestamp = Date.now()) {
  if (typeof lat !== "number" || typeof lng !== "number")
    throw new Error("LocationModel: lat and lng must be numbers");
  if (lat < -90  || lat > 90)   throw new Error("LocationModel: lat out of range");
  if (lng < -180 || lng > 180)  throw new Error("LocationModel: lng out of range");

  return { lat, lng, accuracy, timestamp };
}

/**
 * Builds a LocationModel from a browser GeolocationPosition.
 * @param {GeolocationPosition} position
 * @returns {LocationModel}
 */
export function fromGeolocationPosition(position) {
  return createLocation(
    position.coords.latitude,
    position.coords.longitude,
    position.coords.accuracy,
    position.timestamp
  );
}
