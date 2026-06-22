import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import SearchBar from '../components/ui/SearchBar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import * as RecipeManager from '../data/RecipeManager.js';
import * as TagManager from '../data/TagManager.js';
import * as FavoriteManager from '../data/FavoriteManager.js';
import { getAverageRating } from '../data/ReviewManager.js';
import { getUserById } from '../data/UserManager.js';

/** Sort option value → RecipeManager sortBy key. */
const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Highest Rated', value: 'highest-rated' },
  { label: 'Most Reviewed', value: 'most-reviewed' },
  { label: 'Quickest', value: 'quickest' },
];

/** Number of recipes per page. */
const PAGE_SIZE = 12;

/**
 * Enrich a raw recipe with authorName, averageRating, and resolved tags.
 * @param {Object} recipe - Raw recipe from RecipeManager.
 * @param {Array<Object>} allTags - All tags from TagManager.
 * @returns {Object} Enriched recipe.
 */
function enrichRecipe(recipe, allTags) {
  const authorResult = getUserById(recipe.authorId);
  const authorName = authorResult.success && authorResult.user
    ? authorResult.user.displayName
    : 'Unknown';

  const ratingResult = getAverageRating(recipe.id);
  const averageRating = ratingResult.averageRating || 0;

  const tags = Array.isArray(recipe.tagIds)
    ? recipe.tagIds
        .map((tid) => allTags.find((t) => t.id === tid))
        .filter(Boolean)
    : [];

  return { ...recipe, authorName, averageRating, tags };
}

/**
 * RecipeBrowsePage — main recipe browsing page for FlavorVault.
 * Supports URL-driven search, tag filtering, sorting, and pagination.
 */
function RecipeBrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { currentUser, isLoggedIn } = useAuth();
  const { addToast } = useToast();

  /* --------------- URL-driven state --------------- */
  const query = searchParams.get('query') || '';
  const activeTagId = searchParams.get('tag') || '';
  const sortBy = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page'), 10) || 1;

  /* --------------- Local state --------------- */
  const [allTags, setAllTags] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* --------------- Load tags on mount --------------- */
  useEffect(() => {
    try {
      const result = TagManager.getAllTags();
      if (result.success) {
        setAllTags(result.tags);
      }
    } catch {
      /* Tags are non-critical; continue without them */
    }
  }, []);

  /* --------------- Load favorites on mount / auth change --------------- */
  useEffect(() => {
    if (isLoggedIn && currentUser) {
      try {
        const result = FavoriteManager.getFavorites(currentUser.id);
        if (result.success) {
          setFavoriteIds(result.recipeIds);
        }
      } catch {
        /* Favorites are non-critical */
      }
    } else {
      setFavoriteIds([]);
    }
  }, [isLoggedIn, currentUser]);

  /* --------------- Search / filter / sort / paginate --------------- */
  useEffect(() => {
    setLoading(true);
    setError(null);

    try {
      const tagIds = activeTagId ? [activeTagId] : [];
      const result = RecipeManager.searchRecipes({
        query: query || undefined,
        tagIds: tagIds.length > 0 ? tagIds : undefined,
        sortBy,
        page,
        pageSize: PAGE_SIZE,
      });

      if (result.success) {
        setRecipes(result.recipes);
        setTotalPages(result.totalPages);
        setCurrentPage(result.currentPage);
        setTotalCount(result.totalCount);
      } else {
        setRecipes([]);
        setTotalPages(1);
        setCurrentPage(1);
        setTotalCount(0);
        setError('Failed to load recipes.');
      }
    } catch {
      setRecipes([]);
      setTotalPages(1);
      setCurrentPage(1);
      setTotalCount(0);
      setError('An unexpected error occurred while loading recipes.');
    } finally {
      setLoading(false);
    }
  }, [query, activeTagId, sortBy, page]);

  /* --------------- Enriched recipes --------------- */
  const enrichedRecipes = useMemo(
    () => recipes.map((r) => enrichRecipe(r, allTags)),
    [recipes, allTags],
  );

  /* --------------- URL param helpers --------------- */
  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        if (val === null || val === undefined || val === '') {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  /* --------------- Handlers --------------- */
  const handleSearchChange = useCallback(
    (value) => {
      updateParams({ query: value || null, page: null });
    },
    [updateParams],
  );

  const handleTagClick = useCallback(
    (tagId) => {
      updateParams({ tag: tagId || null, page: null });
    },
    [updateParams],
  );

  const handleSortChange = useCallback(
    (e) => {
      updateParams({ sort: e.target.value, page: null });
    },
    [updateParams],
  );

  const handlePageChange = useCallback(
    (newPage) => {
      updateParams({ page: newPage > 1 ? newPage : null });
    },
    [updateParams],
  );

  const handleFavoriteToggle = useCallback(
    (recipeId) => {
      if (!isLoggedIn || !currentUser) return;

      try {
        const result = FavoriteManager.toggleFavorite(currentUser.id, recipeId);
        if (result.success) {
          setFavoriteIds((prev) =>
            result.favorited
              ? [...prev, recipeId]
              : prev.filter((id) => id !== recipeId),
          );
          addToast(
            result.favorited ? 'Recipe added to favorites!' : 'Recipe removed from favorites.',
            result.favorited ? 'success' : 'info',
          );
        } else {
          addToast('Failed to update favorite.', 'error');
        }
      } catch {
        addToast('An error occurred while updating favorite.', 'error');
      }
    },
    [isLoggedIn, currentUser, addToast],
  );

  const handleCreateRecipe = useCallback(() => {
    navigate('/recipes/new');
  }, [navigate]);

  /* --------------- Determine empty-state type --------------- */
  const hasFilters = query || activeTagId;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page title */}
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Browse Recipes</h1>

      {/* Search + filter bar */}
      <div className="space-y-4 mb-8">
        {/* Search + sort row */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <SearchBar
              value={query}
              onChange={handleSearchChange}
              placeholder="Search by title, ingredient, or tag…"
            />
          </div>

          {/* Sort dropdown */}
          <div className="flex-shrink-0">
            <label htmlFor="recipe-sort" className="sr-only">
              Sort recipes
            </label>
            <select
              id="recipe-sort"
              value={sortBy}
              onChange={handleSortChange}
              className="w-full sm:w-auto px-4 py-2 text-sm border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-shadow duration-150"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tag pills */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
            {/* "All" pill */}
            <button
              type="button"
              onClick={() => handleTagClick('')}
              className={`px-3 py-1 text-sm font-medium rounded-full transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
                !activeTagId
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              aria-pressed={!activeTagId}
            >
              All
            </button>

            {allTags.map((tag) => {
              const isActive = activeTagId === tag.id;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => handleTagClick(isActive ? '' : tag.id)}
                  className={`px-3 py-1 text-sm font-medium rounded-full transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
                    isActive
                      ? 'bg-orange-500 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                  aria-pressed={isActive}
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <EmptyState
          title="Something went wrong"
          message={error}
          actionLabel="Retry"
          onAction={() => updateParams({ page: page || null })}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="w-12 h-12 text-red-400"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          }
        />
      )}

      {/* Empty state — no results */}
      {!loading && !error && enrichedRecipes.length === 0 && (
        <EmptyState
          title="No recipes found"
          message={
            hasFilters
              ? 'Try adjusting your search or filters to find what you\'re looking for.'
              : 'There are no recipes yet. Be the first to share one!'
          }
          actionLabel={isLoggedIn ? 'Create a Recipe' : undefined}
          onAction={isLoggedIn ? handleCreateRecipe : undefined}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="w-12 h-12 text-slate-300"
            >
              <path d="M3 3h18v18H3z" />
              <path d="M12 8v8" />
              <path d="M8 12h8" />
            </svg>
          }
        />
      )}

      {/* Recipe grid */}
      {!loading && !error && enrichedRecipes.length > 0 && (
        <>
          {/* Results summary */}
          <p className="text-sm text-slate-500 mb-4" aria-live="polite">
            Showing{' '}
            <span className="font-medium text-slate-700">
              {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, totalCount)}
            </span>{' '}
            of <span className="font-medium text-slate-700">{totalCount}</span> recipes
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrichedRecipes.map((recipe, idx) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                index={idx}
                isFavorite={favoriteIds.includes(recipe.id)}
                onFavoriteToggle={isLoggedIn ? handleFavoriteToggle : undefined}
                showFavorite={isLoggedIn}
              />
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}

export default RecipeBrowsePage;
