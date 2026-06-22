/**
 * FlavorVault — Review data manager.
 * Handles adding, deleting, listing, and rating computation for recipe reviews.
 */

import {
  getCollection,
  setCollection,
  getById,
  addItem,
  removeItem,
} from './localStorageUtils.js';
import { generateId } from '../utils/helpers.js';

/** @type {string} localStorage key for reviews. */
const REVIEWS_KEY = 'fv_reviews';

/** @type {string} localStorage key for users. */
const USERS_KEY = 'fv_users';

/**
 * Add a review for a recipe.
 *
 * @param {Object} params
 * @param {string} params.recipeId
 * @param {string} params.userId
 * @param {number} params.rating
 * @param {string} params.text
 * @returns {{ success: boolean, review?: Object, errors?: string[] }}
 */
export function addReview({ recipeId, userId, rating, text }) {
  const errors = [];

  if (!recipeId || typeof recipeId !== 'string') {
    errors.push('Recipe ID is required.');
  }

  if (!userId || typeof userId !== 'string') {
    errors.push('User ID is required.');
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('Rating must be an integer between 1 and 5.');
  }

  if (typeof text === 'string' && text.length > 1000) {
    errors.push('Review text must be 1000 characters or fewer.');
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const reviews = getCollection(REVIEWS_KEY);
  const existing = reviews.find((r) => r.recipeId === recipeId && r.userId === userId);
  if (existing) {
    return { success: false, errors: ['You have already reviewed this recipe.'] };
  }

  const review = {
    id: generateId(),
    recipeId,
    userId,
    rating,
    text: typeof text === 'string' ? text : '',
    createdAt: new Date().toISOString(),
  };

  addItem(REVIEWS_KEY, review);
  return { success: true, review };
}

/**
 * Delete a review. Allowed if the user is the reviewer or an admin.
 *
 * @param {string} reviewId
 * @param {string} userId - The ID of the user attempting deletion.
 * @returns {{ success: boolean, errors?: string[] }}
 */
export function deleteReview(reviewId, userId) {
  const review = getById(REVIEWS_KEY, reviewId);
  if (!review) {
    return { success: false, errors: ['Review not found.'] };
  }

  const user = getById(USERS_KEY, userId);
  if (!user) {
    return { success: false, errors: ['User not found.'] };
  }

  if (review.userId !== userId && user.role !== 'admin') {
    return { success: false, errors: ['You do not have permission to delete this review.'] };
  }

  removeItem(REVIEWS_KEY, reviewId);
  return { success: true };
}

/**
 * Get paginated reviews for a recipe, sorted newest first.
 *
 * @param {string} recipeId
 * @param {number} [page=1]
 * @param {number} [pageSize=10]
 * @returns {{ success: boolean, reviews: Array<Object>, totalCount: number, totalPages: number, currentPage: number }}
 */
export function getReviewsByRecipe(recipeId, page = 1, pageSize = 10) {
  const allReviews = getCollection(REVIEWS_KEY);
  const recipeReviews = allReviews
    .filter((r) => r.recipeId === recipeId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalCount = recipeReviews.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const start = (currentPage - 1) * pageSize;
  const reviews = recipeReviews.slice(start, start + pageSize);

  return { success: true, reviews, totalCount, totalPages, currentPage };
}

/**
 * Compute the average rating and review count for a recipe.
 *
 * @param {string} recipeId
 * @returns {{ success: boolean, averageRating: number, count: number }}
 */
export function getAverageRating(recipeId) {
  const allReviews = getCollection(REVIEWS_KEY);
  const recipeReviews = allReviews.filter((r) => r.recipeId === recipeId);
  const count = recipeReviews.length;

  if (count === 0) {
    return { success: true, averageRating: 0, count: 0 };
  }

  const sum = recipeReviews.reduce((acc, r) => acc + r.rating, 0);
  const averageRating = Math.round((sum / count) * 100) / 100;

  return { success: true, averageRating, count };
}
