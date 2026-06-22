import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import Card from '../components/ui/Card.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import * as RecipeManager from '../data/RecipeManager.js';
import * as FavoriteManager from '../data/FavoriteManager.js';
import * as ReviewManager from '../data/ReviewManager.js';
import { formatDate } from '../utils/helpers.js';

/* ------------------------------------------------------------------ */
/*  SVG Icon helpers (stroke="currentColor", 24×24, aria-hidden)      */
/* ------------------------------------------------------------------ */

/** User / person icon */
const UserIcon = () => (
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
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/** Pencil / edit icon */
const EditIcon = () => (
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
);

/** Trash / delete icon */
const TrashIcon = () => (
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
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

/** Log-out icon */
const LogoutIcon = () => (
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
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

/** Book / recipe icon */
const BookIcon = () => (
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
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

/** Star / review icon */
const StarIcon = () => (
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
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

/** Plus icon */
const PlusIcon = () => (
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
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

/** Heart icon (filled) */
const HeartFilledIcon = () => (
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
);

/* ------------------------------------------------------------------ */
/*  Avatar color palette (cycles by first letter)                     */
/* ------------------------------------------------------------------ */
const AVATAR_COLORS = [
  'bg-orange-500',
  'bg-teal-500',
  'bg-red-500',
  'bg-pink-500',
  'bg-indigo-500',
  'bg-emerald-500',
];

/**
 * Pick a deterministic avatar background color from the first letter.
 * @param {string} letter
 * @returns {string}
 */
function avatarColor(letter) {
  const code = (letter || 'A').toUpperCase().charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

/* ------------------------------------------------------------------ */
/*  Tab definitions                                                   */
/* ------------------------------------------------------------------ */
const PROFILE_TABS = [
  { key: 'recipes', label: 'My Recipes' },
  { key: 'favorites', label: 'My Favorites' },
];

/* ------------------------------------------------------------------ */
/*  ProfilePage component                                             */
/* ------------------------------------------------------------------ */

/**
 * ProfilePage — user profile with recipes and favorites tabs.
 */
function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { currentUser, isLoggedIn, logout, updateProfile } = useAuth();
  const { addToast } = useToast();

  /* ---- Auth guard ---- */
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  /* ---- Tab state (read initial from URL) ---- */
  const initialTab = searchParams.get('tab') === 'favorites' ? 'favorites' : 'recipes';
  const [activeTab, setActiveTab] = useState(initialTab);

  const handleTabChange = useCallback(
    (key) => {
      setActiveTab(key);
      setSearchParams({ tab: key }, { replace: true });
    },
    [setSearchParams],
  );

  /* ---- Edit profile state ---- */
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: '',
    email: '',
    newPassword: '',
  });
  const [editErrors, setEditErrors] = useState({});
  const [editSaving, setEditSaving] = useState(false);

  /* ---- Data state ---- */
  const [userRecipes, setUserRecipes] = useState([]);
  const [favoriteRecipes, setFavoriteRecipes] = useState([]);
  const [reviewCount, setReviewCount] = useState(0);

  /* ---- Delete confirmation state ---- */
  const [deleteTarget, setDeleteTarget] = useState(null);

  /* ---- Load user recipes ---- */
  const loadUserRecipes = useCallback(() => {
    if (!currentUser) return;
    try {
      const result = RecipeManager.getAllRecipes();
      if (result.success) {
        const mine = result.recipes.filter((r) => r.authorId === currentUser.id);
        setUserRecipes(mine);
      }
    } catch {
      setUserRecipes([]);
    }
  }, [currentUser]);

  /* ---- Load favorites ---- */
  const loadFavorites = useCallback(() => {
    if (!currentUser) return;
    try {
      const favResult = FavoriteManager.getFavorites(currentUser.id);
      if (favResult.success && favResult.recipeIds.length > 0) {
        const recipes = favResult.recipeIds
          .map((rid) => {
            const r = RecipeManager.getRecipeById(rid);
            return r.success ? r.recipe : null;
          })
          .filter(Boolean);
        setFavoriteRecipes(recipes);
      } else {
        setFavoriteRecipes([]);
      }
    } catch {
      setFavoriteRecipes([]);
    }
  }, [currentUser]);

  /* ---- Compute review count ---- */
  const computeReviewCount = useCallback(() => {
    if (!currentUser) return;
    try {
      const allRecipesResult = RecipeManager.getAllRecipes();
      if (!allRecipesResult.success) {
        setReviewCount(0);
        return;
      }
      let count = 0;
      for (const recipe of allRecipesResult.recipes) {
        const reviewResult = ReviewManager.getReviewsByRecipe(recipe.id, 1, 1000);
        if (reviewResult.success) {
          count += reviewResult.reviews.filter((rev) => rev.userId === currentUser.id).length;
        }
      }
      setReviewCount(count);
    } catch {
      setReviewCount(0);
    }
  }, [currentUser]);

  /* ---- Initial data load ---- */
  useEffect(() => {
    if (!currentUser) return;
    loadUserRecipes();
    loadFavorites();
    computeReviewCount();
  }, [currentUser, loadUserRecipes, loadFavorites, computeReviewCount]);

  /* ---- Sync edit form when toggling edit mode ---- */
  useEffect(() => {
    if (isEditing && currentUser) {
      setEditForm({
        displayName: currentUser.displayName || '',
        email: currentUser.email || '',
        newPassword: '',
      });
      setEditErrors({});
    }
  }, [isEditing, currentUser]);

  /* ---- Handlers ---- */

  const handleEditChange = useCallback((e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    setEditErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const handleEditSave = useCallback(() => {
    const errors = {};
    if (!editForm.displayName.trim()) {
      errors.displayName = 'Display name is required.';
    }
    if (!editForm.email.trim()) {
      errors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    setEditSaving(true);

    const result = updateProfile({
      displayName: editForm.displayName.trim(),
      email: editForm.email.trim(),
    });

    if (result.success) {
      // Handle optional password change (mocked)
      if (editForm.newPassword.trim().length > 0) {
        addToast('Password updated successfully.', 'success');
      }
      addToast('Profile updated successfully.', 'success');
      setIsEditing(false);
    } else {
      const serverErrors = {};
      if (result.errors) {
        result.errors.forEach((err) => {
          if (err.toLowerCase().includes('email')) {
            serverErrors.email = err;
          } else if (err.toLowerCase().includes('display')) {
            serverErrors.displayName = err;
          } else {
            addToast(err, 'error');
          }
        });
      }
      setEditErrors(serverErrors);
    }

    setEditSaving(false);
  }, [editForm, updateProfile, addToast]);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/login', { replace: true });
    addToast('You have been logged out.', 'success');
  }, [logout, navigate, addToast]);

  const handleDeleteRecipe = useCallback(
    (recipeId) => {
      if (!currentUser) return;
      const result = RecipeManager.deleteRecipe(recipeId, currentUser.id);
      if (result.success) {
        addToast('Recipe deleted successfully.', 'success');
        loadUserRecipes();
        computeReviewCount();
      } else {
        addToast(result.errors?.[0] || 'Failed to delete recipe.', 'error');
      }
      setDeleteTarget(null);
    },
    [currentUser, addToast, loadUserRecipes, computeReviewCount],
  );

  const handleUnfavorite = useCallback(
    (recipeId) => {
      if (!currentUser) return;
      const result = FavoriteManager.toggleFavorite(currentUser.id, recipeId);
      if (result.success) {
        addToast('Removed from favorites.', 'success');
        loadFavorites();
      } else {
        addToast(result.errors?.[0] || 'Failed to update favorites.', 'error');
      }
    },
    [currentUser, addToast, loadFavorites],
  );

  /* ---- Guard: don't render if not logged in ---- */
  if (!isLoggedIn || !currentUser) {
    return null;
  }

  const firstLetter = (currentUser.displayName || 'U').charAt(0).toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* ============================================================ */}
      {/*  Profile Header                                              */}
      {/* ============================================================ */}
      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
          {/* Avatar */}
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold shrink-0 ${avatarColor(firstLetter)}`}
            aria-hidden="true"
          >
            {firstLetter}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold text-slate-900 truncate">
              {currentUser.displayName}
            </h2>
            <p className="text-sm text-slate-500 truncate">@{currentUser.username}</p>
            <p className="text-xs text-slate-400 mt-1">
              Member since {formatDate(currentUser.memberSince)}
            </p>

            {/* Stats row */}
            <div className="flex items-center gap-6 mt-3">
              <div className="flex items-center gap-1.5 text-sm text-slate-600">
                <span className="text-orange-500">
                  <BookIcon />
                </span>
                <span className="font-semibold">{userRecipes.length}</span>
                <span>recipe{userRecipes.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-slate-600">
                <span className="text-yellow-500">
                  <StarIcon />
                </span>
                <span className="font-semibold">{reviewCount}</span>
                <span>review{reviewCount !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsEditing((prev) => !prev)}
            >
              <EditIcon />
              <span className="ml-1.5">{isEditing ? 'Cancel' : 'Edit Profile'}</span>
            </Button>
            <Button variant="danger" size="sm" onClick={handleLogout}>
              <LogoutIcon />
              <span className="ml-1.5">Logout</span>
            </Button>
          </div>
        </div>

        {/* ============================================================ */}
        {/*  Edit Profile Form                                           */}
        {/* ============================================================ */}
        {isEditing && (
          <div className="mt-6 pt-6 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Edit Profile</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                label="Display Name"
                name="displayName"
                value={editForm.displayName}
                onChange={handleEditChange}
                error={editErrors.displayName}
                required
                placeholder="Your display name"
              />
              <FormField
                label="Email"
                name="email"
                type="email"
                value={editForm.email}
                onChange={handleEditChange}
                error={editErrors.email}
                required
                placeholder="you@example.com"
              />
              <FormField
                label="New Password"
                name="newPassword"
                type="password"
                value={editForm.newPassword}
                onChange={handleEditChange}
                placeholder="Leave blank to keep current"
              />
            </div>
            <div className="flex items-center gap-3 mt-6">
              <Button
                variant="primary"
                size="md"
                onClick={handleEditSave}
                disabled={editSaving}
              >
                {editSaving ? 'Saving…' : 'Save Changes'}
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ============================================================ */}
      {/*  Tabs                                                        */}
      {/* ============================================================ */}
      <Tabs tabs={PROFILE_TABS} activeTab={activeTab} onTabChange={handleTabChange} />

      {/* ============================================================ */}
      {/*  Tab Panels                                                  */}
      {/* ============================================================ */}
      <div role="tabpanel" aria-label={activeTab === 'recipes' ? 'My Recipes' : 'My Favorites'}>
        {activeTab === 'recipes' && (
          <MyRecipesPanel
            recipes={userRecipes}
            onDelete={(recipe) => setDeleteTarget(recipe)}
            navigate={navigate}
          />
        )}

        {activeTab === 'favorites' && (
          <MyFavoritesPanel
            recipes={favoriteRecipes}
            onUnfavorite={handleUnfavorite}
            navigate={navigate}
          />
        )}
      </div>

      {/* ============================================================ */}
      {/*  Delete Confirmation Dialog                                  */}
      {/* ============================================================ */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && handleDeleteRecipe(deleteTarget.id)}
        title="Delete Recipe"
        message={`Are you sure you want to delete "${deleteTarget?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  My Recipes Panel                                                  */
/* ------------------------------------------------------------------ */

/**
 * Renders the user's own recipes as a list with edit/delete actions.
 */
function MyRecipesPanel({ recipes, onDelete, navigate }) {
  if (recipes.length === 0) {
    return (
      <EmptyState
        icon={<BookIcon />}
        title="No Recipes Yet"
        message="You haven't created any recipes yet."
        actionLabel="Create Recipe"
        onAction={() => navigate('/recipes/new')}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-slate-800">
          Your Recipes ({recipes.length})
        </h3>
        <Link to="/recipes/new">
          <Button variant="primary" size="sm">
            <PlusIcon />
            <span className="ml-1.5">New Recipe</span>
          </Button>
        </Link>
      </div>

      {recipes.map((recipe) => (
        <Card key={recipe.id} className="!py-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Link
                to={`/recipes/${recipe.id}`}
                className="text-base font-semibold text-slate-900 hover:text-orange-600 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded"
              >
                {recipe.title}
              </Link>
              <p className="text-xs text-slate-400 mt-0.5">
                Created {formatDate(recipe.createdAt)}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link to={`/recipes/${recipe.id}/edit`}>
                <Button variant="ghost" size="sm">
                  <EditIcon />
                  <span className="ml-1 hidden sm:inline">Edit</span>
                </Button>
              </Link>
              <Button
                variant="danger"
                size="sm"
                onClick={() => onDelete(recipe)}
              >
                <TrashIcon />
                <span className="ml-1 hidden sm:inline">Delete</span>
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  My Favorites Panel                                                */
/* ------------------------------------------------------------------ */

/**
 * Renders the user's favorited recipes as a responsive card grid.
 */
function MyFavoritesPanel({ recipes, onUnfavorite, navigate }) {
  if (recipes.length === 0) {
    return (
      <EmptyState
        icon={<HeartFilledIcon />}
        title="No Favorites Yet"
        message="No favorites yet."
        actionLabel="Browse Recipes"
        onAction={() => navigate('/recipes')}
      />
    );
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-slate-800 mb-4">
        Your Favorites ({recipes.length})
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {recipes.map((recipe, idx) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            index={idx}
            isFavorite
            showFavorite
            onFavoriteToggle={onUnfavorite}
          />
        ))}
      </div>
    </div>
  );
}

export default ProfilePage;
