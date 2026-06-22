import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import Button from '../components/ui/Button.jsx';
import StarRating from '../components/StarRating.jsx';
import Pagination from '../components/Pagination.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import * as RecipeManager from '../data/RecipeManager.js';
import * as ReviewManager from '../data/ReviewManager.js';
import * as FavoriteManager from '../data/FavoriteManager.js';
import * as TagManager from '../data/TagManager.js';
import * as UserManager from '../data/UserManager.js';

/** Reviews per page constant. */
const REVIEWS_PER_PAGE = 10;

/** Max review text length. */
const MAX_REVIEW_LENGTH = 1000;

/**
 * ClockIcon — inline SVG clock icon.
 */
function ClockIcon() {
  return (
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
      className="w-5 h-5 text-slate-500"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

/**
 * UtensilIcon — inline SVG utensil/servings icon.
 */
function UtensilIcon() {
  return (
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
      className="w-5 h-5 text-slate-500"
    >
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}

/**
 * HeartIcon — inline SVG heart icon, filled or outlined.
 * @param {{ filled: boolean }} props
 */
function HeartIcon({ filled }) {
  if (filled) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        stroke="none"
        aria-hidden="true"
        className="w-6 h-6 text-red-500"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    );
  }

  return (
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
      className="w-6 h-6 text-slate-400"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

/**
 * RecipeDetailPage — full recipe detail page with reviews, favorites, and admin actions.
 */
function RecipeDetailPage() {
  const { id: recipeId } = useParams();
  const navigate = useNavigate();
  const { currentUser, isLoggedIn, isAdmin } = useAuth();
  const { addToast } = useToast();

  // Recipe state
  const [recipe, setRecipe] = useState(null);
  const [authorName, setAuthorName] = useState('Unknown');
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Favorite state
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewsPage, setReviewsPage] = useState(1);
  const [reviewsTotalPages, setReviewsTotalPages] = useState(1);
  const [reviewsTotalCount, setReviewsTotalCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewerNames, setReviewerNames] = useState({});

  // Review form state
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [hasReviewed, setHasReviewed] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  // Confirm dialog state
  const [deleteRecipeOpen, setDeleteRecipeOpen] = useState(false);
  const [deleteReviewId, setDeleteReviewId] = useState(null);

  /**
   * Load reviews for the current recipe and page.
   */
  const loadReviews = useCallback(
    (page = 1) => {
      try {
        const result = ReviewManager.getReviewsByRecipe(recipeId, page, REVIEWS_PER_PAGE);
        if (result.success) {
          setReviews(result.reviews);
          setReviewsPage(result.currentPage);
          setReviewsTotalPages(result.totalPages);
          setReviewsTotalCount(result.totalCount);

          // Resolve reviewer display names
          const names = {};
          result.reviews.forEach((r) => {
            if (!names[r.userId]) {
              const userResult = UserManager.getUserById(r.userId);
              names[r.userId] = userResult.success ? userResult.user.displayName : 'Unknown User';
            }
          });
          setReviewerNames((prev) => ({ ...prev, ...names }));
        }
      } catch {
        addToast('Failed to load reviews.', 'error');
      }
    },
    [recipeId, addToast]
  );

  /**
   * Load average rating for the current recipe.
   */
  const loadAverageRating = useCallback(() => {
    try {
      const result = ReviewManager.getAverageRating(recipeId);
      if (result.success) {
        setAverageRating(result.averageRating);
      }
    } catch {
      // Silently fail — rating display will show 0
    }
  }, [recipeId]);

  /**
   * Check if the current user has already reviewed this recipe.
   */
  const checkHasReviewed = useCallback(() => {
    if (!isLoggedIn || !currentUser) {
      setHasReviewed(false);
      return;
    }
    try {
      const result = ReviewManager.getReviewsByRecipe(recipeId, 1, 1000);
      if (result.success) {
        const found = result.reviews.some((r) => r.userId === currentUser.id);
        setHasReviewed(found);
      }
    } catch {
      setHasReviewed(false);
    }
  }, [recipeId, isLoggedIn, currentUser]);

  // Initial data load
  useEffect(() => {
    setLoading(true);
    try {
      const recipeResult = RecipeManager.getRecipeById(recipeId);
      if (!recipeResult.success || !recipeResult.recipe) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const loadedRecipe = recipeResult.recipe;
      setRecipe(loadedRecipe);

      // Resolve author name
      const authorResult = UserManager.getUserById(loadedRecipe.authorId);
      setAuthorName(authorResult.success ? authorResult.user.displayName : 'Unknown');

      // Resolve tags
      const allTagsResult = TagManager.getAllTags();
      if (allTagsResult.success) {
        const recipeTags = allTagsResult.tags.filter((t) =>
          Array.isArray(loadedRecipe.tagIds) && loadedRecipe.tagIds.includes(t.id)
        );
        setTags(recipeTags);
      }

      // Check favorite status
      if (isLoggedIn && currentUser) {
        const favResult = FavoriteManager.isFavorite(currentUser.id, recipeId);
        if (favResult.success) {
          setIsFavorited(favResult.isFavorite);
        }
      }

      loadReviews(1);
      loadAverageRating();
      checkHasReviewed();
    } catch {
      setNotFound(true);
      addToast('Failed to load recipe.', 'error');
    } finally {
      setLoading(false);
    }
  }, [recipeId, isLoggedIn, currentUser, loadReviews, loadAverageRating, checkHasReviewed, addToast]);

  /**
   * Handle recipe deletion.
   */
  const handleDeleteRecipe = useCallback(() => {
    if (!currentUser) return;
    try {
      const result = RecipeManager.deleteRecipe(recipeId, currentUser.id);
      if (result.success) {
        addToast('Recipe deleted successfully.', 'success');
        navigate('/recipes');
      } else {
        addToast(result.errors?.[0] || 'Failed to delete recipe.', 'error');
      }
    } catch {
      addToast('An unexpected error occurred while deleting the recipe.', 'error');
    }
  }, [recipeId, currentUser, addToast, navigate]);

  /**
   * Handle review deletion.
   */
  const handleDeleteReview = useCallback(() => {
    if (!currentUser || !deleteReviewId) return;
    try {
      const result = ReviewManager.deleteReview(deleteReviewId, currentUser.id);
      if (result.success) {
        addToast('Review deleted successfully.', 'success');
        loadReviews(reviewsPage);
        loadAverageRating();
        checkHasReviewed();
      } else {
        addToast(result.errors?.[0] || 'Failed to delete review.', 'error');
      }
    } catch {
      addToast('An unexpected error occurred while deleting the review.', 'error');
    } finally {
      setDeleteReviewId(null);
    }
  }, [currentUser, deleteReviewId, addToast, loadReviews, reviewsPage, loadAverageRating, checkHasReviewed]);

  /**
   * Handle review submission.
   */
  const handleSubmitReview = useCallback(
    (e) => {
      e.preventDefault();
      setReviewError('');

      if (reviewRating < 1 || reviewRating > 5) {
        setReviewError('Please select a rating between 1 and 5.');
        return;
      }

      if (reviewText.length > MAX_REVIEW_LENGTH) {
        setReviewError(`Review text must be ${MAX_REVIEW_LENGTH} characters or fewer.`);
        return;
      }

      if (!currentUser) return;

      setSubmittingReview(true);
      try {
        const result = ReviewManager.addReview({
          recipeId,
          userId: currentUser.id,
          rating: reviewRating,
          text: reviewText.trim(),
        });

        if (result.success) {
          addToast('Review submitted successfully!', 'success');
          setReviewRating(0);
          setReviewText('');
          loadReviews(1);
          loadAverageRating();
          checkHasReviewed();
        } else {
          addToast(result.errors?.[0] || 'Failed to submit review.', 'error');
        }
      } catch {
        addToast('An unexpected error occurred while submitting the review.', 'error');
      } finally {
        setSubmittingReview(false);
      }
    },
    [reviewRating, reviewText, currentUser, recipeId, addToast, loadReviews, loadAverageRating, checkHasReviewed]
  );

  /**
   * Handle favorite toggle.
   */
  const handleToggleFavorite = useCallback(() => {
    if (!isLoggedIn || !currentUser) return;
    setFavoriteLoading(true);
    try {
      const result = FavoriteManager.toggleFavorite(currentUser.id, recipeId);
      if (result.success) {
        setIsFavorited(result.favorited);
        addToast(
          result.favorited ? 'Recipe added to favorites!' : 'Recipe removed from favorites.',
          'success'
        );
      } else {
        addToast(result.errors?.[0] || 'Failed to update favorite.', 'error');
      }
    } catch {
      addToast('An unexpected error occurred.', 'error');
    } finally {
      setFavoriteLoading(false);
    }
  }, [isLoggedIn, currentUser, recipeId, addToast]);

  // Format date helper
  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const isOwner = isLoggedIn && currentUser && recipe && recipe.authorId === currentUser.id;
  const canManage = isOwner || isAdmin;

  // Loading skeleton
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-slate-200 rounded w-3/4" />
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="flex gap-4">
            <div className="h-6 bg-slate-200 rounded w-24" />
            <div className="h-6 bg-slate-200 rounded w-24" />
            <div className="h-6 bg-slate-200 rounded w-24" />
            <div className="h-6 bg-slate-200 rounded w-24" />
          </div>
          <div className="h-20 bg-slate-200 rounded" />
          <div className="space-y-3">
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-5/6" />
            <div className="h-4 bg-slate-200 rounded w-4/6" />
          </div>
        </div>
      </div>
    );
  }

  // 404 state
  if (notFound || !recipe) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-800 mb-4">Recipe Not Found</h1>
        <p className="text-slate-600 mb-6">
          The recipe you are looking for does not exist or has been removed.
        </p>
        <Link
          to="/recipes"
          className="inline-flex items-center gap-2 text-orange-600 hover:text-orange-700 font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded"
        >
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
            className="w-5 h-5"
          >
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Recipes
        </Link>
      </div>
    );
  }

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-10">
      {/* ── Header ── */}
      <header className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight break-words">
              {recipe.title}
            </h1>
            <p className="text-sm text-slate-500">
              By <span className="font-medium text-slate-700">{authorName}</span>
              {' · '}
              Posted on {formatDate(recipe.createdAt)}
            </p>
          </div>

          {/* Favorite + Owner/Admin actions */}
          <div className="flex items-center gap-3 shrink-0">
            {isLoggedIn && (
              <button
                type="button"
                onClick={handleToggleFavorite}
                disabled={favoriteLoading}
                className="p-2 rounded-full hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors duration-150 disabled:opacity-50"
                aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                <HeartIcon filled={isFavorited} />
              </button>
            )}

            {canManage && (
              <>
                <Link
                  to={`/recipes/${recipe.id}/edit`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                >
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
                    className="w-4 h-4"
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit
                </Link>
                <Button
                  variant="danger"
                  size="md"
                  onClick={() => setDeleteRecipeOpen(true)}
                >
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
                    className="w-4 h-4 mr-1.5"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>

        {/* ── Meta row ── */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-slate-600">
          <div className="flex items-center gap-1.5">
            <ClockIcon />
            <span>Prep: <strong className="text-slate-800">{recipe.prepTime} min</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <ClockIcon />
            <span>Cook: <strong className="text-slate-800">{recipe.cookTime} min</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <ClockIcon />
            <span>Total: <strong className="text-slate-800">{totalTime} min</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <UtensilIcon />
            <span>Servings: <strong className="text-slate-800">{recipe.servings}</strong></span>
          </div>
        </div>

        {/* ── Tags ── */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag.id}
                className="inline-block px-3 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* ── Description ── */}
      {recipe.description && (
        <section>
          <p className="text-slate-700 leading-relaxed">{recipe.description}</p>
        </section>
      )}

      {/* ── Ingredients ── */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Ingredients</h2>
        <ul className="space-y-2">
          {recipe.ingredients.map((ingredient, idx) => {
            const checkId = `ingredient-${idx}`;
            return (
              <li key={checkId} className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id={checkId}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-orange-500 focus:ring-orange-500 cursor-pointer accent-orange-500 shrink-0"
                />
                <label
                  htmlFor={checkId}
                  className="text-slate-700 cursor-pointer select-none leading-relaxed"
                >
                  {ingredient}
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ── Steps ── */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-4">Preparation Steps</h2>
        <ol className="space-y-4">
          {recipe.steps.map((step, idx) => (
            <li key={`step-${idx}`} className="flex gap-4">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-500 text-white text-sm font-bold shrink-0">
                {idx + 1}
              </span>
              <p className="text-slate-700 leading-relaxed pt-1">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Reviews Section ── */}
      <section className="space-y-8">
        <div className="border-t border-slate-200 pt-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Reviews{' '}
            <span className="text-lg font-normal text-slate-500">({reviewsTotalCount})</span>
          </h2>

          {/* Average rating display */}
          <div className="flex items-center gap-3 mb-6">
            <StarRating rating={averageRating} readonly size="lg" />
            <span className="text-lg font-semibold text-slate-800">
              {averageRating.toFixed(1)} out of 5
            </span>
            <span className="text-sm text-slate-500">
              ({reviewsTotalCount} {reviewsTotalCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>

          {/* ── Review submission form ── */}
          {isLoggedIn && !hasReviewed && (
            <form
              onSubmit={handleSubmitReview}
              className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4 mb-8"
            >
              <h3 className="text-lg font-semibold text-slate-800">Write a Review</h3>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700" id="rating-label">
                  Your Rating <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <StarRating
                  rating={reviewRating}
                  onRate={setReviewRating}
                  readonly={false}
                  size="lg"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="review-text" className="block text-sm font-medium text-slate-700">
                  Your Review
                </label>
                <textarea
                  id="review-text"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  maxLength={MAX_REVIEW_LENGTH}
                  rows={4}
                  placeholder="Share your experience with this recipe..."
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors duration-150 resize-y"
                  aria-describedby="review-char-count"
                />
                <p id="review-char-count" className="text-xs text-slate-400 text-right">
                  {reviewText.length}/{MAX_REVIEW_LENGTH}
                </p>
              </div>

              {reviewError && (
                <p role="alert" className="text-sm text-red-600">
                  {reviewError}
                </p>
              )}

              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={submittingReview || reviewRating < 1}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </Button>
              </div>
            </form>
          )}

          {isLoggedIn && hasReviewed && (
            <div
              className="bg-orange-50 border border-orange-200 rounded-lg px-4 py-3 text-sm text-orange-700 mb-8"
              role="status"
            >
              You have already reviewed this recipe.
            </div>
          )}

          {/* ── Reviews list ── */}
          {reviews.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <p className="text-lg font-medium">No reviews yet</p>
              <p className="text-sm mt-1">Be the first to share your thoughts on this recipe!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-800 text-sm">
                          {reviewerNames[review.userId] || 'Unknown User'}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      <StarRating rating={review.rating} readonly size="sm" />
                    </div>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setDeleteReviewId(review.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors duration-150 shrink-0"
                        aria-label={`Delete review by ${reviewerNames[review.userId] || 'Unknown User'}`}
                      >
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
                          className="w-4 h-4"
                        >
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    )}
                  </div>

                  {review.text && (
                    <p className="mt-3 text-sm text-slate-600 leading-relaxed">{review.text}</p>
                  )}
                </article>
              ))}

              {/* Pagination */}
              <Pagination
                currentPage={reviewsPage}
                totalPages={reviewsTotalPages}
                onPageChange={(page) => loadReviews(page)}
              />
            </div>
          )}
        </div>
      </section>

      {/* ── Confirm Dialogs ── */}
      <ConfirmDialog
        isOpen={deleteRecipeOpen}
        onClose={() => setDeleteRecipeOpen(false)}
        onConfirm={handleDeleteRecipe}
        title="Delete Recipe"
        message="Are you sure you want to delete this recipe? This action cannot be undone and all associated reviews will also be removed."
        confirmLabel="Delete"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={deleteReviewId !== null}
        onClose={() => setDeleteReviewId(null)}
        onConfirm={handleDeleteReview}
        title="Delete Review"
        message="Are you sure you want to delete this review? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

export default RecipeDetailPage;
