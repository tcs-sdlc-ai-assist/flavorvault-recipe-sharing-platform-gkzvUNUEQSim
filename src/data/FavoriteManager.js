/**
 * FlavorVault — Favorite data manager.
 * Handles toggling, listing, and checking favorite recipes per user.
 */

import { getCollection, setCollection, addItem } from './localStorageUtils.js';
import { generateId } from '../utils/helpers.js';

/** @type {string} localStorage key for favorites. */
const FAVORITES_KEY = 'fv_favorites';

/**
 * Toggle a recipe as a favorite for a user.
 * If the favorite exists, it is removed. If it does not exist, it is added.
 *
 * @param {string} userId
 * @param {string} recipeId
 * @returns {{ success: boolean, favorited: boolean, errors?: string[] }}
 */
export function toggleFavorite(userId, recipeId) {
  if (!userId || typeof userId !== 'string') {
    return { success: false, favorited: false, errors: ['User ID is required.'] };
  }

  if (!recipeId || typeof recipeId !== 'string') {
    return { success: false, favorited: false, errors: ['Recipe ID is required.'] };
  }

  const favorites = getCollection(FAVORITES_KEY);
  const existingIndex = favorites.findIndex(
    (f) => f.userId === userId && f.recipeId === recipeId
  );

  if (existingIndex !== -1) {
    // Remove the favorite
    favorites.splice(existingIndex, 1);
    setCollection(FAVORITES_KEY, favorites);
    return { success: true, favorited: false };
  }

  // Add the favorite
  const favorite = {
    id: generateId(),
    userId,
    recipeId,
    createdAt: new Date().toISOString(),
  };

  addItem(FAVORITES_KEY, favorite);
  return { success: true, favorited: true };
}

/**
 * Get all favorite recipe IDs for a user.
 *
 * @param {string} userId
 * @returns {{ success: boolean, recipeIds: string[] }}
 */
export function getFavorites(userId) {
  const favorites = getCollection(FAVORITES_KEY);
  const recipeIds = favorites
    .filter((f) => f.userId === userId)
    .map((f) => f.recipeId);
  return { success: true, recipeIds };
}

/**
 * Check whether a recipe is favorited by a user.
 *
 * @param {string} userId
 * @param {string} recipeId
 * @returns {{ success: boolean, isFavorite: boolean }}
 */
export function isFavorite(userId, recipeId) {
  const favorites = getCollection(FAVORITES_KEY);
  const found = favorites.some((f) => f.userId === userId && f.recipeId === recipeId);
  return { success: true, isFavorite: found };
}
