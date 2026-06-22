/**
 * FlavorVault — Generic CRUD helpers for localStorage.
 * All collection keys use the 'fv_' prefix.
 */

import {
  SEED_USERS,
  SEED_RECIPES,
  SEED_REVIEWS,
  SEED_TAGS,
  SEED_FAVORITES,
} from './seedData.js';

/** @type {string} Prefix for all FlavorVault localStorage keys. */
const KEY_PREFIX = 'fv_';

/** @type {string} Key used to track the seeded data version. */
const VERSION_KEY = `${KEY_PREFIX}version`;

/**
 * Retrieve a collection (array) from localStorage by key.
 * Returns an empty array when the key does not exist or the stored value is not
 * valid JSON.
 *
 * @param {string} key - The localStorage key (without prefix — the caller
 *   supplies the full key, e.g. 'fv_recipes').
 * @returns {Array<Object>} The parsed array, or [].
 */
export function getCollection(key) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Persist a collection (array) to localStorage.
 *
 * @param {string} key - The localStorage key.
 * @param {Array<Object>} data - The array to store.
 */
export function setCollection(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`[FlavorVault] Failed to save collection "${key}":`, error);
  }
}

/**
 * Find a single item by its `id` property inside a stored collection.
 *
 * @param {string} key - The localStorage key.
 * @param {string} id - The id to search for.
 * @returns {Object|null} The matching item, or null if not found.
 */
export function getById(key, id) {
  const collection = getCollection(key);
  return collection.find((item) => item.id === id) || null;
}

/**
 * Append an item to a stored collection and persist.
 *
 * @param {string} key - The localStorage key.
 * @param {Object} item - The item to add.
 * @returns {Array<Object>} The updated collection.
 */
export function addItem(key, item) {
  const collection = getCollection(key);
  collection.push(item);
  setCollection(key, collection);
  return collection;
}

/**
 * Merge updates into an existing item (matched by id) and persist.
 *
 * @param {string} key - The localStorage key.
 * @param {string} id - The id of the item to update.
 * @param {Object} updates - An object whose properties will be shallow-merged
 *   into the existing item.
 * @returns {Object|null} The updated item, or null if the id was not found.
 */
export function updateItem(key, id, updates) {
  const collection = getCollection(key);
  const index = collection.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }
  collection[index] = { ...collection[index], ...updates };
  setCollection(key, collection);
  return collection[index];
}

/**
 * Remove an item by id from a stored collection and persist.
 *
 * @param {string} key - The localStorage key.
 * @param {string} id - The id of the item to remove.
 * @returns {boolean} True if an item was removed, false otherwise.
 */
export function removeItem(key, id) {
  const collection = getCollection(key);
  const filtered = collection.filter((item) => item.id !== id);
  if (filtered.length === collection.length) {
    return false;
  }
  setCollection(key, filtered);
  return true;
}

/**
 * Seed localStorage with initial demo data if it has not been initialized yet.
 * Checks for the 'fv_version' key — if absent, writes all seed collections and
 * sets the version to '1.0'.
 */
export function initializeData() {
  try {
    const existingVersion = localStorage.getItem(VERSION_KEY);
    if (existingVersion) {
      return;
    }

    setCollection(`${KEY_PREFIX}users`, SEED_USERS);
    setCollection(`${KEY_PREFIX}recipes`, SEED_RECIPES);
    setCollection(`${KEY_PREFIX}reviews`, SEED_REVIEWS);
    setCollection(`${KEY_PREFIX}tags`, SEED_TAGS);
    setCollection(`${KEY_PREFIX}favorites`, SEED_FAVORITES);
    setCollection(`${KEY_PREFIX}session`, []);

    localStorage.setItem(VERSION_KEY, '1.0');
  } catch (error) {
    console.error('[FlavorVault] Failed to initialize seed data:', error);
  }
}
