/**
 * FlavorVault — User data manager.
 * Handles registration, login, profile editing, listing, and deletion.
 */

import {
  getCollection,
  setCollection,
  getById,
  addItem,
  updateItem,
  removeItem,
} from './localStorageUtils.js';
import { generateId, hashPassword, validateEmail, validateUsername } from '../utils/helpers.js';

/** @type {string} localStorage key for users. */
const USERS_KEY = 'fv_users';

/** @type {string} localStorage key for reviews. */
const REVIEWS_KEY = 'fv_reviews';

/** @type {string} localStorage key for favorites. */
const FAVORITES_KEY = 'fv_favorites';

/** @type {string} The seeded admin user ID that cannot be deleted. */
const ADMIN_USER_ID = 'user-admin';

/**
 * Register a new user.
 *
 * @param {Object} params
 * @param {string} params.displayName
 * @param {string} params.email
 * @param {string} params.username
 * @param {string} params.password
 * @param {string} params.confirmPassword
 * @returns {{ success: boolean, user?: Object, errors?: string[] }}
 */
export function registerUser({ displayName, email, username, password, confirmPassword }) {
  const errors = [];

  if (!displayName || typeof displayName !== 'string' || displayName.trim().length === 0) {
    errors.push('Display name is required.');
  }

  if (!validateEmail(email)) {
    errors.push('A valid email address is required.');
  }

  if (!validateUsername(username)) {
    errors.push('Username must be alphanumeric and between 3-20 characters.');
  }

  if (typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters.');
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const users = getCollection(USERS_KEY);

  const emailLower = email.toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === emailLower)) {
    errors.push('Email is already in use.');
  }

  const usernameLower = username.toLowerCase();
  if (users.some((u) => u.username.toLowerCase() === usernameLower)) {
    errors.push('Username is already taken.');
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const user = {
    id: generateId(),
    displayName: displayName.trim(),
    email: email.trim(),
    username: username.trim(),
    passwordHash: hashPassword(password),
    role: 'user',
    memberSince: new Date().toISOString().split('T')[0],
  };

  addItem(USERS_KEY, user);
  return { success: true, user };
}

/**
 * Authenticate a user by username and password.
 *
 * @param {Object} params
 * @param {string} params.username
 * @param {string} params.password
 * @returns {{ success: boolean, user?: Object, errors?: string[] }}
 */
export function loginUser({ username, password }) {
  if (!username || !password) {
    return { success: false, errors: ['Username and password are required.'] };
  }

  const users = getCollection(USERS_KEY);
  const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());

  if (!user) {
    return { success: false, errors: ['Invalid username or password.'] };
  }

  if (user.passwordHash !== hashPassword(password)) {
    return { success: false, errors: ['Invalid username or password.'] };
  }

  return { success: true, user };
}

/**
 * Edit a user's profile (displayName and email).
 *
 * @param {string} userId
 * @param {Object} params
 * @param {string} params.displayName
 * @param {string} params.email
 * @returns {{ success: boolean, user?: Object, errors?: string[] }}
 */
export function editProfile(userId, { displayName, email }) {
  const errors = [];

  if (!displayName || typeof displayName !== 'string' || displayName.trim().length === 0) {
    errors.push('Display name is required.');
  }

  if (!validateEmail(email)) {
    errors.push('A valid email address is required.');
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const user = getById(USERS_KEY, userId);
  if (!user) {
    return { success: false, errors: ['User not found.'] };
  }

  const users = getCollection(USERS_KEY);
  const emailLower = email.toLowerCase();
  if (users.some((u) => u.id !== userId && u.email.toLowerCase() === emailLower)) {
    return { success: false, errors: ['Email is already in use.'] };
  }

  const updated = updateItem(USERS_KEY, userId, {
    displayName: displayName.trim(),
    email: email.trim(),
  });

  return { success: true, user: updated };
}

/**
 * Return all users.
 *
 * @returns {{ success: boolean, users: Array<Object> }}
 */
export function listUsers() {
  const users = getCollection(USERS_KEY);
  return { success: true, users };
}

/**
 * Delete a user and their associated reviews and favorites.
 *
 * @param {string} userId - The ID of the user to delete.
 * @param {string} currentUserId - The ID of the user performing the deletion.
 * @returns {{ success: boolean, errors?: string[] }}
 */
export function deleteUser(userId, currentUserId) {
  if (userId === currentUserId) {
    return { success: false, errors: ['You cannot delete your own account.'] };
  }

  if (userId === ADMIN_USER_ID) {
    return { success: false, errors: ['The seeded admin account cannot be deleted.'] };
  }

  const user = getById(USERS_KEY, userId);
  if (!user) {
    return { success: false, errors: ['User not found.'] };
  }

  // Remove user's reviews
  const reviews = getCollection(REVIEWS_KEY);
  const filteredReviews = reviews.filter((r) => r.userId !== userId);
  setCollection(REVIEWS_KEY, filteredReviews);

  // Remove user's favorites
  const favorites = getCollection(FAVORITES_KEY);
  const filteredFavorites = favorites.filter((f) => f.userId !== userId);
  setCollection(FAVORITES_KEY, filteredFavorites);

  // Remove the user
  removeItem(USERS_KEY, userId);

  return { success: true };
}

/**
 * Get a single user by ID.
 *
 * @param {string} id
 * @returns {{ success: boolean, user?: Object, errors?: string[] }}
 */
export function getUserById(id) {
  const user = getById(USERS_KEY, id);
  if (!user) {
    return { success: false, errors: ['User not found.'] };
  }
  return { success: true, user };
}
