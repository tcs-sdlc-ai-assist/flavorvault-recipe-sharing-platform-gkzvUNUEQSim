/**
 * FlavorVault — Session data manager.
 * Handles session creation, retrieval, and clearing using localStorage.
 */

import { generateId } from '../utils/helpers.js';

/** @type {string} localStorage key for the active session. */
const SESSION_KEY = 'fv_session';

/**
 * Get the current session from localStorage.
 *
 * @returns {Object|null} The parsed session object, or null if none exists.
 */
export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw === null) {
      return null;
    }
    const session = JSON.parse(raw);
    if (!session || typeof session !== 'object' || !session.userId) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

/**
 * Create and persist a new session for the given user.
 *
 * @param {string} userId - The ID of the user to create a session for.
 * @returns {{ success: boolean, session?: Object, errors?: string[] }}
 */
export function setSession(userId) {
  if (!userId || typeof userId !== 'string') {
    return { success: false, errors: ['A valid user ID is required.'] };
  }

  const session = {
    userId,
    token: generateId(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };

  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { success: true, session };
  } catch (error) {
    return { success: false, errors: ['Failed to save session.'] };
  }
}

/**
 * Remove the current session from localStorage.
 *
 * @returns {{ success: boolean }}
 */
export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Silently ignore — session is already gone or inaccessible.
  }
  return { success: true };
}
