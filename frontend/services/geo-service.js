// frontend/services/geo-service.js
// ─────────────────────────────────────────────────────────────
// GPS tracking engine — the brain of the system.
//
// Responsibilities:
//   1. Continuously watch user's GPS position
//   2. Calculate speed from consecutive positions
//   3. Compute adaptive geofence radius per task
//   4. Track stay-duration per task (anti-spam timer)
//   5. Fire reminder callback when conditions are met
//   6. Handle GPS errors gracefully
//
// Used by: dashboard.html
// ─────────────────────────────────────────────────────────────

import { fromGeolocationPosition } from "../../common/types/location.js";
import { calculateSpeed }          from "../utils/speed-calculator.js";
import { calculateAdaptiveRadius } from "../utils/radius-calculator.js";
import { isInsideGeofence }        from "../utils/distance.js";

// Internal state — one geo-service instance per page session
let watchId       = null;   // browser watchPosition handle
let prevLocation  = null;   // last recorded LocationModel
let currentSpeed  = 0;      // m/s, updated on every GPS tick

// Per-task stay timers: { taskId → { enteredAt: ms, timerId: TimeoutId } }
const stayTimers  = {};

/**
 * Start continuous GPS tracking.
 *
 * @param {TaskModel[]} tasks            - Active tasks to monitor
 * @param {function(TaskModel):void} onTrigger - Called when a task reminder fires
 * @param {function(string):void} onError      - Called with error message string
 */
export function startTracking(tasks, onTrigger, onError) {
  if (!navigator.geolocation) {
    onError("Geolocation is not supported by your browser.");
    return;
  }

  watchId = navigator.geolocation.watchPosition(
    (position) => handlePositionUpdate(position, tasks, onTrigger),
    (err)      => handleGpsError(err, onError),
    {
      enableHighAccuracy: true,
      timeout:            10_000, // 10 s before error fires
      maximumAge:         0,      // always fresh reading
    }
  );
}

/**
 * Stop GPS tracking and clear all stay timers.
 */
export function stopTracking() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
  // Cancel all pending stay timers
  Object.values(stayTimers).forEach(({ timerId }) => clearTimeout(timerId));
  Object.keys(stayTimers).forEach((key) => delete stayTimers[key]);
  prevLocation = null;
  currentSpeed = 0;
}

// ── Private helpers ───────────────────────────────────────────

/**
 * Called on every GPS tick.
 * @param {GeolocationPosition} position
 * @param {TaskModel[]} tasks
 * @param {function(TaskModel):void} onTrigger
 */
function handlePositionUpdate(position, tasks, onTrigger) {
  const curr = fromGeolocationPosition(position);

  // Update speed from consecutive positions
  if (prevLocation) {
    currentSpeed = calculateSpeed(prevLocation, curr);
  }
  prevLocation = curr;

  // Evaluate every active task
  tasks.forEach((task) => {
    if (!task.isActive || task.isCompleted) return;
    evaluateTask(task, curr, onTrigger);
  });
}

/**
 * Check if user is inside a task's adaptive geofence.
 * Manages the stay-duration timer.
 * @param {TaskModel} task
 * @param {LocationModel} userLocation
 * @param {function(TaskModel):void} onTrigger
 */
function evaluateTask(task, userLocation, onTrigger) {
  const adaptiveRadius = calculateAdaptiveRadius(task.baseRadius, currentSpeed);
  const inside = isInsideGeofence(userLocation, task.location, adaptiveRadius);

  if (inside) {
    // User just entered — start stay timer if not already running
    if (!stayTimers[task.id]) {
      stayTimers[task.id] = {
        enteredAt: Date.now(),
        timerId: setTimeout(() => {
          // User has stayed long enough → fire the reminder
          onTrigger(task);
          delete stayTimers[task.id];
        }, task.stayDuration * 1000),
      };
    }
  } else {
    // User exited before stay duration completed → cancel timer (anti-spam)
    if (stayTimers[task.id]) {
      clearTimeout(stayTimers[task.id].timerId);
      delete stayTimers[task.id];
    }
  }
}

/**
 * Map GeolocationPositionError codes to human-readable strings.
 * @param {GeolocationPositionError} err
 * @param {function(string):void} onError
 */
function handleGpsError(err, onError) {
  const messages = {
    1: "Location permission denied. Please allow location access in your browser settings.",
    2: "Location unavailable. Make sure GPS is enabled on your device.",
    3: "Location request timed out. Check your GPS signal and try again.",
  };
  onError(messages[err.code] || "An unknown GPS error occurred.");
}

/**
 * Returns current tracked speed (m/s) — used for UI display.
 * @returns {number}
 */
export function getCurrentSpeed() {
  return currentSpeed;
}
