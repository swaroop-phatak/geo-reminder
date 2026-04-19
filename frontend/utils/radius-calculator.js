// frontend/utils/radius-calculator.js
// ─────────────────────────────────────────────────────────────
// Computes dynamic geofence radius based on user speed.
// Core adaptive logic of the project.
// Used by: geo-service.js
// ─────────────────────────────────────────────────────────────

/**
 * Calculate adaptive geofence radius.
 *
 * Logic:
 *   - Stationary / walking → use baseRadius as-is (user is precise)
 *   - Cycling              → expand radius moderately
 *   - Driving              → expand radius aggressively
 *     (so fast-moving users get an earlier warning)
 *
 * Formula: adaptiveRadius = baseRadius + (speedMs * SPEED_MULTIPLIER)
 *
 * @param {number} baseRadius  - Task's configured radius in metres
 * @param {number} speedMs     - Current speed in m/s
 * @returns {number}           - Clamped adaptive radius in metres
 */
export function calculateAdaptiveRadius(baseRadius, speedMs) {
  const SPEED_MULTIPLIER = 10; // 10m of extra radius per 1 m/s of speed
  const MIN_RADIUS       = 50;  // never shrink below 50 m
  const MAX_RADIUS       = 500; // never exceed 500 m (avoids false positives in cities)

  const adaptive = baseRadius + speedMs * SPEED_MULTIPLIER;
  return Math.min(Math.max(adaptive, MIN_RADIUS), MAX_RADIUS);
}
