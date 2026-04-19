// frontend/services/task-service.js
// ─────────────────────────────────────────────────────────────
// Firestore CRUD for TaskModel — ZERO UI logic here.
// Collection: users/{userId}/tasks
// ─────────────────────────────────────────────────────────────

import { db } from "../../firebase-config.js";
import { createTask, taskFromDoc } from "../../common/types/task.js";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// Firestore collection reference for a user's tasks
const tasksRef = (userId) => collection(db, "users", userId, "tasks");

/**
 * Save a new task to Firestore.
 * @param {string} userId
 * @param {string} title
 * @param {{lat:number, lng:number}} location
 * @param {number} [baseRadius]
 * @param {number} [stayDuration]
 * @returns {Promise<TaskModel>} saved task with Firestore id
 */
export async function addTask(userId, title, location, baseRadius = 100, stayDuration = 30) {
  const task = createTask(userId, title, location, baseRadius, stayDuration);
  // Remove null id before saving — Firestore will generate one
  const { id: _ignored, ...taskData } = task;
  const docRef = await addDoc(tasksRef(userId), taskData);
  return { ...task, id: docRef.id };
}

/**
 * Fetch all active tasks for a user.
 * @param {string} userId
 * @returns {Promise<TaskModel[]>}
 */
export async function getUserTasks(userId) {
  const q = query(tasksRef(userId), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(taskFromDoc);
}

/**
 * Mark a task as completed.
 * @param {string} userId
 * @param {string} taskId
 * @returns {Promise<void>}
 */
export async function completeTask(userId, taskId) {
  const ref = doc(db, "users", userId, "tasks", taskId);
  await updateDoc(ref, { isCompleted: true, isActive: false });
}

/**
 * Toggle a task's active monitoring state.
 * @param {string} userId
 * @param {string} taskId
 * @param {boolean} isActive
 * @returns {Promise<void>}
 */
export async function setTaskActive(userId, taskId, isActive) {
  const ref = doc(db, "users", userId, "tasks", taskId);
  await updateDoc(ref, { isActive });
}

/**
 * Permanently delete a task.
 * @param {string} userId
 * @param {string} taskId
 * @returns {Promise<void>}
 */
export async function deleteTask(userId, taskId) {
  const ref = doc(db, "users", userId, "tasks", taskId);
  await deleteDoc(ref);
}
