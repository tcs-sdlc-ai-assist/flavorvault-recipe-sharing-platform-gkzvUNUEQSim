/**
 * FlavorVault — Recipe data manager.
 * Handles CRUD, search, filtering, sorting, and pagination for recipes.
 */

import {
  getCollection,
  setCollection,
  getById,
  addItem,
  updateItem,
  removeItem,
} from './localStorageUtils.js';
import { generateId } from '../utils/helpers.js';
import { getAverageRating, getReviewsByRecipe } from './ReviewManager.js';

/** @type {string} localStorage key for recipes. */
const RECIPES_KEY = 'fv_recipes';

/** @type {string} localStorage key for reviews. */
const REVIEWS_KEY = 'fv_reviews';

/** @type {string} localStorage key for users. */
const USERS_KEY = 'fv_users';

/**
 * Validate core recipe fields.
 *
 * @param {Object} recipeObj
 * @returns {string[]} Array of validation error messages (empty if valid).
 */
function validateRecipe(recipeObj) {
  const errors = [];

  if (!recipeObj.title || typeof recipeObj.title !== 'string' || recipeObj.title.trim().length === 0) {
    errors.push('Title is required.');
  }

  if (!Array.isArray(recipeObj.ingredients) || recipeObj.ingredients.length === 0) {
    errors.push('At least one ingredient is required.');
  }

  if (!Array.isArray(recipeObj.steps) || recipeObj.steps.length === 0) {
    errors.push('At least one step is required.');
  }

  return errors;
}

/**
 * Create a new recipe.
 *
 * @param {Object} recipeObj - The recipe data.
 * @param {string} authorId - The ID of the user creating the recipe.
 * @returns {{ success: boolean, recipe?: Object, errors?: string[] }}
 */
export function createRecipe(recipeObj, authorId) {
  const errors = validateRecipe(recipeObj);

  if (!authorId || typeof authorId !== 'string') {
    errors.push('Author ID is required.');
  }

  if (errors.length > 0) {
    return { success: false, errors };
  }

  const now = new Date().toISOString();
  const recipe = {
    id: generateId(),
    title: recipeObj.title.trim(),
    description: recipeObj.description || '',
    ingredients: recipeObj.ingredients,
    steps: recipeObj.steps,
    prepTime: recipeObj.prepTime || 0,
    cookTime: recipeObj.cookTime || 0,
    servings: recipeObj.servings || 1,
    tagIds: Array.isArray(recipeObj.tagIds) ? recipeObj.tagIds : [],
    authorId,
    createdAt: now,
    updatedAt: now,
  };

  addItem(RECIPES_KEY, recipe);
  return { success: true, recipe };
}

/**
 * Edit an existing recipe. Only the author or an admin may edit.
 *
 * @param {string} recipeId
 * @param {Object} updates
 * @param {string} userId - The ID of the user attempting the edit.
 * @returns {{ success: boolean, recipe?: Object, errors?: string[] }}
 */
export function editRecipe(recipeId, updates, userId) {
  const recipe = getById(RECIPES_KEY, recipeId);
  if (!recipe) {
    return { success: false, errors: ['Recipe not found.'] };
  }

  const user = getById(USERS_KEY, userId);
  if (!user) {
    return { success: false, errors: ['User not found.'] };
  }

  if (recipe.authorId !== userId && user.role !== 'admin') {
    return { success: false, errors: ['You do not have permission to edit this recipe.'] };
  }

  // Build the merged object for validation
  const merged = { ...recipe, ...updates };
  const errors = validateRecipe(merged);
  if (errors.length > 0) {
    return { success: false, errors };
  }

  const sanitized = {};
  if (updates.title !== undefined) sanitized.title = updates.title.trim();
  if (updates.description !== undefined) sanitized.description = updates.description;
  if (updates.ingredients !== undefined) sanitized.ingredients = updates.ingredients;
  if (updates.steps !== undefined) sanitized.steps = updates.steps;
  if (updates.prepTime !== undefined) sanitized.prepTime = updates.prepTime;
  if (updates.cookTime !== undefined) sanitized.cookTime = updates.cookTime;
  if (updates.servings !== undefined) sanitized.servings = updates.servings;
  if (updates.tagIds !== undefined) sanitized.tagIds = updates.tagIds;
  sanitized.updatedAt = new Date().toISOString();

  const updated = updateItem(RECIPES_KEY, recipeId, sanitized);
  return { success: true, recipe: updated };
}

/**
 * Delete a recipe and its associated reviews. Only the author or an admin may delete.
 *
 * @param {string} recipeId
 * @param {string} userId - The ID of the user attempting the deletion.
 * @returns {{ success: boolean, errors?: string[] }}
 */
export function deleteRecipe(recipeId, userId) {
  const recipe = getById(RECIPES_KEY, recipeId);
  if (!recipe) {
    return { success: false, errors: ['Recipe not found.'] };
  }

  const user = getById(USERS_KEY, userId);
  if (!user) {
    return { success: false, errors: ['User not found.'] };
  }

  if (recipe.authorId !== userId && user.role !== 'admin') {
    return { success: false, errors: ['You do not have permission to delete this recipe.'] };
  }

  // Remove associated reviews
  const reviews = getCollection(REVIEWS_KEY);
  const filteredReviews = reviews.filter((r) => r.recipeId !== recipeId);
  setCollection(REVIEWS_KEY, filteredReviews);

  // Remove the recipe
  removeItem(RECIPES_KEY, recipeId);
  return { success: true };
}

/**
 * Get a single recipe by ID.
 *
 * @param {string} id
 * @returns {{ success: boolean, recipe?: Object, errors?: string[] }}
 */
export function getRecipeById(id) {
  const recipe = getById(RECIPES_KEY, id);
  if (!recipe) {
    return { success: false, errors: ['Recipe not found.'] };
  }
  return { success: true, recipe };
}

/**
 * Get all recipes.
 *
 * @returns {{ success: boolean, recipes: Array<Object> }}
 */
export function getAllRecipes() {
  const recipes = getCollection(RECIPES_KEY);
  return { success: true, recipes };
}

/**
 * Search, filter, sort, and paginate recipes.
 *
 * @param {Object} params
 * @param {string} [params.query] - Text to match against title, ingredients, or tags.
 * @param {string[]} [params.tagIds] - Tag IDs to filter by.
 * @param {string} [params.sortBy] - 'newest' | 'highest-rated' | 'most-reviewed' | 'quickest'.
 * @param {number} [params.page=1]
 * @param {number} [params.pageSize=12]
 * @returns {{ success: boolean, recipes: Array<Object>, totalCount: number, totalPages: number, currentPage: number }}
 */
export function searchRecipes({ query, tagIds, sortBy, page = 1, pageSize = 12 } = {}) {
  let recipes = getCollection(RECIPES_KEY);

  // Filter by text query (title, ingredients, tag names)
  if (query && typeof query === 'string' && query.trim().length > 0) {
    const q = query.trim().toLowerCase();
    recipes = recipes.filter((recipe) => {
      const titleMatch = recipe.title.toLowerCase().includes(q);
      const ingredientMatch = Array.isArray(recipe.ingredients) &&
        recipe.ingredients.some((ing) => ing.toLowerCase().includes(q));
      const tagMatch = Array.isArray(recipe.tagIds) &&
        recipe.tagIds.some((tid) => tid.toLowerCase().includes(q));
      return titleMatch || ingredientMatch || tagMatch;
    });
  }

  // Filter by tag IDs
  if (Array.isArray(tagIds) && tagIds.length > 0) {
    recipes = recipes.filter((recipe) =>
      Array.isArray(recipe.tagIds) && tagIds.every((tid) => recipe.tagIds.includes(tid))
    );
  }

  // Sort
  const sortKey = sortBy || 'newest';
  if (sortKey === 'newest') {
    recipes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sortKey === 'highest-rated') {
    const ratingCache = {};
    recipes.forEach((r) => {
      const result = getAverageRating(r.id);
      ratingCache[r.id] = result.averageRating;
    });
    recipes.sort((a, b) => (ratingCache[b.id] || 0) - (ratingCache[a.id] || 0));
  } else if (sortKey === 'most-reviewed') {
    const countCache = {};
    recipes.forEach((r) => {
      const result = getAverageRating(r.id);
      countCache[r.id] = result.count;
    });
    recipes.sort((a, b) => (countCache[b.id] || 0) - (countCache[a.id] || 0));
  } else if (sortKey === 'quickest') {
    recipes.sort((a, b) => {
      const totalA = (a.prepTime || 0) + (a.cookTime || 0);
      const totalB = (b.prepTime || 0) + (b.cookTime || 0);
      return totalA - totalB;
    });
  }

  // Paginate
  const totalCount = recipes.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.max(1, Math.min(page, totalPages));
  const start = (currentPage - 1) * pageSize;
  const paged = recipes.slice(start, start + pageSize);

  return { success: true, recipes: paged, totalCount, totalPages, currentPage };
}
