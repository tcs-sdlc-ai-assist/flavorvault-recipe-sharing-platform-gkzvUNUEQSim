import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { StarRating } from './StarRating.jsx';

/**
 * Left-border color cycling lookup (index % 4).
 */
const BORDER_COLORS = [
  'border-l-4 border-orange-500',
  'border-l-4 border-red-500',
  'border-l-4 border-pink-500',
  'border-l-4 border-teal-500',
];

/**
 * RecipeCard — displays a recipe summary with rating, tags, and optional favorite toggle.
 * Expects an enriched recipe object with authorName, averageRating, and tags array.
 * @param {object} props
 */
export function RecipeCard({ recipe, index = 0, onFavoriteToggle, isFavorite = false, showFavorite = true }) {
  const borderClass = BORDER_COLORS[index % 4];
  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow duration-200 ${borderClass}`}
    >
      <div className="p-5">
        {/* Header row: title + favorite */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <Link
            to={`/recipes/${recipe.id}`}
            className="text-lg font-semibold text-slate-900 hover:text-orange-600 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded line-clamp-2"
          >
            <h3 className="text-lg font-semibold leading-snug">{recipe.title}</h3>
          </Link>

          {showFavorite && (
            <button
              type="button"
              onClick={() => onFavoriteToggle && onFavoriteToggle(recipe.id)}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              className="flex-shrink-0 p-1 rounded-lg transition-colors duration-150 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              {isFavorite ? (
                /* Filled heart */
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="none"
                  className="w-5 h-5 text-red-500"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              ) : (
                /* Outline heart */
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-5 h-5 text-slate-400 hover:text-red-400 transition-colors duration-150"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              )}
            </button>
          )}
        </div>

        {/* Author */}
        {recipe.authorName && (
          <p className="text-sm text-slate-500 mb-3">
            by <span className="font-medium text-slate-700">{recipe.authorName}</span>
          </p>
        )}

        {/* Meta row: time + servings */}
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
          {/* Clock icon + time */}
          <span className="inline-flex items-center gap-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span>
              {recipe.prepTime || 0}m prep + {recipe.cookTime || 0}m cook
              {totalTime > 0 && <span className="text-slate-400 ml-1">({totalTime}m)</span>}
            </span>
          </span>

          {/* Servings */}
          {recipe.servings && (
            <span className="inline-flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              {recipe.servings} serving{recipe.servings !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Rating */}
        {typeof recipe.averageRating === 'number' && (
          <div className="flex items-center gap-2 mb-3">
            <StarRating rating={recipe.averageRating} size="sm" readonly />
            <span className="text-xs text-slate-500">{recipe.averageRating.toFixed(1)}</span>
          </div>
        )}

        {/* Tags */}
        {Array.isArray(recipe.tags) && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {recipe.tags.map((tag) => (
              <span
                key={tag.id || tag.name}
                className="bg-slate-100 text-slate-700 rounded-full px-2 py-0.5 text-xs font-medium"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

RecipeCard.propTypes = {
  recipe: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    authorName: PropTypes.string,
    prepTime: PropTypes.number,
    cookTime: PropTypes.number,
    servings: PropTypes.number,
    averageRating: PropTypes.number,
    tags: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.string,
        name: PropTypes.string.isRequired,
      })
    ),
  }).isRequired,
  index: PropTypes.number,
  onFavoriteToggle: PropTypes.func,
  isFavorite: PropTypes.bool,
  showFavorite: PropTypes.bool,
};

export default RecipeCard;
