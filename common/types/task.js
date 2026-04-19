// common/types/task.js
// ─────────────────────────────────────────────────────────────
// TaskModel — core entity stored in Firestore.
// Collection path: users/{userId}/tasks/{taskId}
// Used by: task-service.js, geo-service.js, dashboard.html
// ─────────────────────────────────────────────────────────────

/**
 * @typedef {Object} TaskModel
 * @property {string|null} id           - Firestore doc ID (null before first save)
 * @property {string}      userId       - Firebase Auth UID of owner
 * @property {string}      title        - Human-readable task label
 * @property {{lat:number,lng:number}} location - Target geographic point
 * @property {number}      baseRadius   - Default geofence radius in metres
 * @property {number}      stayDuration - Seconds user must stay to trigger reminder
 * @property {boolean}     isCompleted  - Triggered/dismissed flag
 * @property {boolean}     isActive     - Whether geofence monitoring is enabled
 * @property {number}      createdAt    - Creation timestamp (ms epoch)
 */

/**
 * Creates a new TaskModel (before saving to Firestore).
 * @param {string} userId
 * @param {string} title
 * @param {{lat:number, lng:number}} location
 * @param {number} [baseRadius=100]   metres
 * @param {number} [stayDuration=30]  seconds
 * @returns {TaskModel}
 */
export function createTask(userId, title, location, baseRadius = 100, stayDuration = 30) {
  if (!userId || typeof userId !== "string")
    throw new Error("Task: userId is required");
  if (!title || typeof title !== "string")
    throw new Error("Task: title is required");
  if (!location || typeof location.lat !== "number" || typeof location.lng !== "number")
    throw new Error("Task: valid location {lat, lng} is required");
  if (baseRadius   <= 0) throw new Error("Task: baseRadius must be positive");
  if (stayDuration <= 0) throw new Error("Task: stayDuration must be positive");

  return {
    id:           null,
    userId,
    title:        title.trim(),
    location:     { lat: location.lat, lng: location.lng },
    baseRadius,
    stayDuration,
    isCompleted:  false,
    isActive:     true,
    createdAt:    Date.now(),
  };
}

/**
 * Converts a Firestore DocumentSnapshot → TaskModel.
 * @param {import("firebase/firestore").DocumentSnapshot} doc
 * @returns {TaskModel}
 */
export function taskFromDoc(doc) {
  return { id: doc.id, ...doc.data() };
}
