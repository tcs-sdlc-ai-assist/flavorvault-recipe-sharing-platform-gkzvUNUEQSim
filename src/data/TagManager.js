/**
 * FlavorVault — Tag data manager.
 * Handles CRUD for recipe tags with case-insensitive uniqueness.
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

/** @type {string} localStorage key for tags. */
const TAGS_KEY = 'fv_tags';

/** @type {string} localStorage key for recipes. */
const RECIPES_KEY = 'fv_recipes';

/**
 * Create a new tag.
 *
 * @param {string} name - The tag name.
 * @returns {{ success: boolean, tag?: Object, errors?: string[] }}
 */
export function createTag(name) {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { success: false, errors: ['Tag name is required.'] };
  }

  const trimmed = name.trim();
  const tags = getCollection(TAGS_KEY);
  const duplicate = tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase());
  if (duplicate) {
    return { success: false, errors: ['A tag with this name already exists.'] };
  }

  const tag = {
    id: generateId(),
    name: trimmed,
  };

  addItem(TAGS_KEY, tag);
  return { success: true, tag };
}

/**
 * Edit an existing tag's name.
 *
 * @param {string} tagId
 * @param {string} name - The new tag name.
 * @returns {{ success: boolean, tag?: Object, errors?: string[] }}
 */
export function editTag(tagId, name) {
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return { success: false, errors: ['Tag name is required.'] };
  }

  const tag = getById(TAGS_KEY, tagId);
  if (!tag) {
    return { success: false, errors: ['Tag not found.'] };
  }

  const trimmed = name.trim();
  const tags = getCollection(TAGS_KEY);
  const duplicate = tags.some(
    (t) => t.id !== tagId && t.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (duplicate) {
    return { success: false, errors: ['A tag with this name already exists.'] };
  }

  const updated = updateItem(TAGS_KEY, tagId, { name: trimmed });
  return { success: true, tag: updated };
}

/**
 * Delete a tag and remove its ID from all recipes' tagIds arrays.
 *
 * @param {string} tagId
 * @returns {{ success: boolean, errors?: string[] }}
 */
export function deleteTag(tagId) {
  const tag = getById(TAGS_KEY, tagId);
  if (!tag) {
    return { success: false, errors: ['Tag not found.'] };
  }

  // Remove tagId from all recipes
  const recipes = getCollection(RECIPES_KEY);
  let changed = false;
  const updatedRecipes = recipes.map((recipe) => {
    if (Array.isArray(recipe.tagIds) && recipe.tagIds.includes(tagId)) {
      changed = true;
      return { ...recipe, tagIds: recipe.tagIds.filter((tid) => tid !== tagId) };
    }
    return recipe;
  });
  if (changed) {
    setCollection(RECIPES_KEY, updatedRecipes);
  }

  // Remove the tag
  removeItem(TAGS_KEY, tagId);
  return { success: true };
}

/**
 * Get all tags.
 *
 * @returns {{ success: boolean, tags: Array<Object> }}
 */
export function getAllTags() {
  const tags = getCollection(TAGS_KEY);
  return { success: true, tags };
}
