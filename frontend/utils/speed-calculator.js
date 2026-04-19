// frontend/utils/speed-calculator.js
// ─────────────────────────────────────────────────────────────
// Calculates user speed from consecutive GPS positions.
// Used by: geo-service.js (dynamic radius adjustment)
// ─────────────────────────────────────────────────────────────

import { getDistanceMetres } from "./distance.js";

/**
 * Calculate speed in m/s between two LocationModel points.
 * Returns 0 if timestamps are equal (avoids division by zero).
 * @param {{lat:number, lng:number, timestamp:number}} prev
 * @param {{lat:number, lng:number, timestamp:number}} curr
 * @returns {number} speed in metres per second
 */
export function calculateSpeed(prev, curr) {
  const timeDeltaMs = curr.timestamp - prev.timestamp;
  if (timeDeltaMs <= 0) return 0;

  const distanceM = getDistanceMetres(prev, curr);
  return distanceM / (timeDeltaMs / 1000); // convert ms → seconds
}

/**
 * Classify speed into a movement mode label.
 * Useful for debugging and future context-aware features.
 * @param {number} speedMs - speed in m/s
 * @returns {"stationary"|"walking"|"cycling"|"driving"}
 */
export function classifySpeed(speedMs) {
  if (speedMs < 0.5)  return "stationary"; // < 1.8 km/h
  if (speedMs < 3)    return "walking";    // < 10.8 km/h
  if (speedMs < 8)    return "cycling";    // < 28.8 km/h
  return "driving";
}
