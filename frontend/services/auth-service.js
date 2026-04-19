// frontend/services/auth-service.js
// ─────────────────────────────────────────────────────────────
// Firebase Auth wrapper — ZERO UI logic here.
// All pages import from this file for auth operations.
// ─────────────────────────────────────────────────────────────

import { auth } from "../../firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

/**
 * Register a new user.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<UserCredential>}
 */
export async function registerUser(email, password) {
  if (!email || !password) throw new Error("Email and password are required");
  return await createUserWithEmailAndPassword(auth, email, password);
}

/**
 * Log in an existing user.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<UserCredential>}
 */
export async function loginUser(email, password) {
  if (!email || !password) throw new Error("Email and password are required");
  return await signInWithEmailAndPassword(auth, email, password);
}

/**
 * Log out the current user.
 * @returns {Promise<void>}
 */
export async function logoutUser() {
  return await signOut(auth);
}

/**
 * Returns the currently signed-in user, or null.
 * @returns {User|null}
 */
export function getCurrentUser() {
  return auth.currentUser;
}

/**
 * Subscribe to auth state changes.
 * @param {function(User|null):void} callback
 * @returns {function} unsubscribe
 */
export function onAuthStateChange(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Redirect to login if user is NOT authenticated.
 * Call at the top of every protected page.
 * @param {string} [loginPath="../pages/login.html"]
 */
export function requireAuth(loginPath = "../pages/login.html") {
  onAuthStateChanged(auth, (user) => {
    if (!user) window.location.href = loginPath;
  });
}

/**
 * Redirect to dashboard if user IS already authenticated.
 * Call on the login page to skip it when already logged in.
 * @param {string} [dashboardPath="./dashboard.html"]
 */
export function redirectIfLoggedIn(dashboardPath = "./dashboard.html") {
  onAuthStateChanged(auth, (user) => {
    if (user) window.location.href = dashboardPath;
  });
}
