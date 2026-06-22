import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import Tabs from '../components/ui/Tabs.jsx';
import Card from '../components/ui/Card.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';
import * as UserManager from '../data/UserManager.js';
import * as RecipeManager from '../data/RecipeManager.js';
import * as ReviewManager from '../data/ReviewManager.js';
import * as TagManager from '../data/TagManager.js';
import { getCollection } from '../data/localStorageUtils.js';
import { formatDate, REFERENCE_DATE } from '../utils/helpers.js';

/** Seeded admin user ID that cannot be deleted. */
const ADMIN_USER_ID = 'user-admin';

/** Dashboard tab definitions. */
const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'reviews', label: 'Reviews' },
  { key: 'tags', label: 'Tags' },
  { key: 'users', label: 'Users' },
];

/* ─── Stat-card color lookup maps ─── */
const STAT_BG_MAP = {
  recipes: 'bg-orange-50',
  users: 'bg-teal-50',
  reviews: 'bg-blue-50',
  weekly: 'bg-pink-50',
};

const STAT_ICON_BG_MAP = {
  recipes: 'bg-orange-100 text-orange-600',
  users: 'bg-teal-100 text-teal-600',
  reviews: 'bg-blue-100 text-blue-600',
  weekly: 'bg-pink-100 text-pink-600',
};

const STAT_TREND_MAP = {
  up: 'text-green-600',
  down: 'text-red-600',
  neutral: 'text-slate-400',
};

/* ─── SVG icon components (stroke="currentColor", 24×24, aria-hidden) ─── */

function RecipeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
      <path d="M7 2v20" />
      <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ReviewsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function WeeklyIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function TrendArrow({ direction }) {
  const colorClass = STAT_TREND_MAP[direction] || STAT_TREND_MAP.neutral;
  if (direction === 'up') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`w-4 h-4 ${colorClass}`}>
        <polyline points="18 15 12 9 6 15" />
      </svg>
    );
  }
  if (direction === 'down') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`w-4 h-4 ${colorClass}`}>
        <polyline points="6 9 12 15 18 9" />
      </svg>
    );
  }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`w-4 h-4 ${colorClass}`}>
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function StarDisplay({ rating }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill={i < rating ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`w-4 h-4 ${i < rating ? 'text-orange-400' : 'text-slate-300'}`}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </span>
  );
}

function EditIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-4 h-4">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-4 h-4">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

/* ─── Mini SVG gauge for the overview ─── */
function MiniGauge({ value, max, color }) {
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - pct * circumference;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true" className="shrink-0">
      <circle cx="44" cy="44" r="36" fill="none" stroke="#e2e8f0" strokeWidth="8" />
      <circle
        cx="44"
        cy="44"
        r="36"
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 44 44)"
        className="transition-all duration-500"
      />
      <text x="44" y="48" textAnchor="middle" className="text-sm font-bold fill-slate-700" fontSize="16">
        {value}
      </text>
    </svg>
  );
}

/* ─── Helper: count recipes created within 7 days of REFERENCE_DATE ─── */
function countRecipesThisWeek(recipes) {
  const refDate = new Date(REFERENCE_DATE + 'T23:59:59Z');
  const weekAgo = new Date(refDate);
  weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);

  return recipes.filter((r) => {
    const created = new Date(r.createdAt);
    return created >= weekAgo && created <= refDate;
  }).length;
}

/* ─── Helper: build user lookup map ─── */
function buildUserMap(users) {
  const map = {};
  users.forEach((u) => {
    map[u.id] = u;
  });
  return map;
}

/* ─── Helper: build recipe lookup map ─── */
function buildRecipeMap(recipes) {
  const map = {};
  recipes.forEach((r) => {
    map[r.id] = r;
  });
  return map;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  AdminDashboardPage                                                       */
/* ═══════════════════════════════════════════════════════════════════════════ */

export default function AdminDashboardPage() {
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  /* ── Admin guard ── */
  useEffect(() => {
    if (!isAdmin) {
      navigate('/recipes', { replace: true });
    }
  }, [isAdmin, navigate]);

  /* ── Tab state ── */
  const [activeTab, setActiveTab] = useState('overview');

  /* ── Data state ── */
  const [recipes, setRecipes] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ── Confirm dialog state ── */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: '',
    message: '',
    confirmLabel: 'Delete',
    onConfirm: () => {},
  });

  /* ── Tag form state ── */
  const [newTagName, setNewTagName] = useState('');
  const [newTagError, setNewTagError] = useState('');
  const [editingTagId, setEditingTagId] = useState(null);
  const [editingTagName, setEditingTagName] = useState('');
  const [editingTagError, setEditingTagError] = useState('');

  /* ── Load all data ── */
  const loadData = useCallback(() => {
    try {
      const recipesResult = RecipeManager.getAllRecipes();
      setRecipes(recipesResult.success ? recipesResult.recipes : []);

      const usersResult = UserManager.listUsers();
      setUsers(usersResult.success ? usersResult.users : []);

      const allReviews = getCollection('fv_reviews');
      setReviews(allReviews);

      const tagsResult = TagManager.getAllTags();
      setTags(tagsResult.success ? tagsResult.tags : []);
    } catch {
      addToast('Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* ── Derived data ── */
  const userMap = buildUserMap(users);
  const recipeMap = buildRecipeMap(recipes);

  /* ── Overview stats ── */
  const totalRecipes = recipes.length;
  const totalUsers = users.length;
  const totalReviews = reviews.length;
  const recipesThisWeek = countRecipesThisWeek(recipes);

  /* ── Reviews: sorted newest first, top 20 ── */
  const recentReviews = [...reviews]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 20);

  /* ── Tag recipe counts ── */
  const tagRecipeCountMap = {};
  recipes.forEach((r) => {
    if (Array.isArray(r.tagIds)) {
      r.tagIds.forEach((tid) => {
        tagRecipeCountMap[tid] = (tagRecipeCountMap[tid] || 0) + 1;
      });
    }
  });

  /* ─── Handlers ─── */

  const handleDeleteReview = useCallback(
    (reviewId) => {
      setConfirmConfig({
        title: 'Delete Review',
        message: 'Are you sure you want to delete this review? This action cannot be undone.',
        confirmLabel: 'Delete',
        onConfirm: () => {
          const result = ReviewManager.deleteReview(reviewId, currentUser.id);
          if (result.success) {
            addToast('Review deleted successfully.', 'success');
            loadData();
          } else {
            addToast(result.errors?.[0] || 'Failed to delete review.', 'error');
          }
        },
      });
      setConfirmOpen(true);
    },
    [currentUser, addToast, loadData],
  );

  const handleCreateTag = useCallback(() => {
    const trimmed = newTagName.trim();
    if (!trimmed) {
      setNewTagError('Tag name is required.');
      return;
    }
    const result = TagManager.createTag(trimmed);
    if (result.success) {
      addToast('Tag created successfully.', 'success');
      setNewTagName('');
      setNewTagError('');
      loadData();
    } else {
      setNewTagError(result.errors?.[0] || 'Failed to create tag.');
    }
  }, [newTagName, addToast, loadData]);

  const handleStartEditTag = useCallback((tag) => {
    setEditingTagId(tag.id);
    setEditingTagName(tag.name);
    setEditingTagError('');
  }, []);

  const handleSaveEditTag = useCallback(() => {
    const trimmed = editingTagName.trim();
    if (!trimmed) {
      setEditingTagError('Tag name is required.');
      return;
    }
    const result = TagManager.editTag(editingTagId, trimmed);
    if (result.success) {
      addToast('Tag updated successfully.', 'success');
      setEditingTagId(null);
      setEditingTagName('');
      setEditingTagError('');
      loadData();
    } else {
      setEditingTagError(result.errors?.[0] || 'Failed to update tag.');
    }
  }, [editingTagId, editingTagName, addToast, loadData]);

  const handleCancelEditTag = useCallback(() => {
    setEditingTagId(null);
    setEditingTagName('');
    setEditingTagError('');
  }, []);

  const handleDeleteTag = useCallback(
    (tagId) => {
      setConfirmConfig({
        title: 'Delete Tag',
        message: 'This will remove the tag from all recipes. Are you sure?',
        confirmLabel: 'Delete',
        onConfirm: () => {
          const result = TagManager.deleteTag(tagId);
          if (result.success) {
            addToast('Tag deleted successfully.', 'success');
            loadData();
          } else {
            addToast(result.errors?.[0] || 'Failed to delete tag.', 'error');
          }
        },
      });
      setConfirmOpen(true);
    },
    [addToast, loadData],
  );

  const handleDeleteUser = useCallback(
    (userId) => {
      setConfirmConfig({
        title: 'Delete User',
        message: 'Are you sure you want to delete this user? Their reviews and favorites will also be removed.',
        confirmLabel: 'Delete',
        onConfirm: () => {
          const result = UserManager.deleteUser(userId, currentUser.id);
          if (result.success) {
            addToast('User deleted successfully.', 'success');
            loadData();
          } else {
            addToast(result.errors?.[0] || 'Failed to delete user.', 'error');
          }
        },
      });
      setConfirmOpen(true);
    },
    [currentUser, addToast, loadData],
  );

  /* ── Guard render ── */
  if (!isAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-500 border-t-transparent" role="status" aria-label="Loading dashboard">
          <span className="sr-only">Loading…</span>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════════════ */
  /*  OVERVIEW TAB                                                         */
  /* ═══════════════════════════════════════════════════════════════════════ */
  const renderOverview = () => {
    const stats = [
      { key: 'recipes', label: 'Total Recipes', count: totalRecipes, icon: <RecipeIcon />, trend: 'up' },
      { key: 'users', label: 'Total Users', count: totalUsers, icon: <UsersIcon />, trend: 'up' },
      { key: 'reviews', label: 'Total Reviews', count: totalReviews, icon: <ReviewsIcon />, trend: 'neutral' },
      { key: 'weekly', label: 'Recipes This Week', count: recipesThisWeek, icon: <WeeklyIcon />, trend: recipesThisWeek > 0 ? 'up' : 'neutral' },
    ];

    return (
      <div className="space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <Card key={stat.key} className={`${STAT_BG_MAP[stat.key]} border-none`}>
              <div className="flex items-center gap-4">
                <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${STAT_ICON_BG_MAP[stat.key]} transition-colors duration-200`}>
                  {stat.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-2xl font-bold text-slate-800">{stat.count}</p>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{stat.label}</p>
                </div>
                <div className="flex items-center">
                  <TrendArrow direction={stat.trend} />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Mini gauge + activity feed */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* SVG Gauge */}
          <Card>
            <div className="flex flex-col items-center gap-3">
              <h3 className="text-sm font-semibold text-slate-700">Weekly Recipe Activity</h3>
              <MiniGauge value={recipesThisWeek} max={Math.max(totalRecipes, 1)} color="#f97316" />
              <p className="text-xs text-slate-500">
                {recipesThisWeek} of {totalRecipes} recipes added this week
              </p>
            </div>
          </Card>

          {/* Recent activity feed */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Activity</h3>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-400">No recent activity.</p>
            ) : (
              <ul className="space-y-3 max-h-56 overflow-y-auto" role="list">
                {[...reviews]
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 5)
                  .map((review) => {
                    const reviewer = userMap[review.userId];
                    const recipe = recipeMap[review.recipeId];
                    return (
                      <li key={review.id} className="flex items-start gap-3 text-sm">
                        <span className={`mt-0.5 flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${review.rating >= 4 ? 'bg-green-100 text-green-600' : review.rating >= 3 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" aria-hidden="true" className="w-3.5 h-3.5">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                          </svg>
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-700">
                            <span className="font-medium">{reviewer?.displayName || 'Unknown User'}</span>
                            {' rated '}
                            <span className="font-medium">{recipe?.title || 'Unknown Recipe'}</span>
                            {' '}
                            <span className="text-orange-500 font-semibold">{review.rating}/5</span>
                          </p>
                          <p className="text-xs text-slate-400">{formatDate(review.createdAt)}</p>
                        </div>
                      </li>
                    );
                  })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    );
  };

  /* ═══════════════════════════════════════════════════════════════════════ */
  /*  REVIEWS TAB                                                          */
  /* ═══════════════════════════════════════════════════════════════════════ */
  const reviewColumns = [
    {
      key: 'recipeId',
      label: 'Recipe',
      render: (val) => {
        const recipe = recipeMap[val];
        return <span className="font-medium text-slate-800">{recipe?.title || 'Unknown Recipe'}</span>;
      },
    },
    {
      key: 'userId',
      label: 'Reviewer',
      render: (val) => {
        const user = userMap[val];
        return <span className="text-slate-700">{user?.displayName || 'Unknown User'}</span>;
      },
    },
    {
      key: 'rating',
      label: 'Rating',
      render: (val) => <StarDisplay rating={val} />,
    },
    {
      key: 'text',
      label: 'Review',
      render: (val) => (
        <span className="text-slate-600 text-xs" title={val}>
          {val && val.length > 100 ? val.slice(0, 100) + '…' : val || '—'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: (val) => <span className="text-slate-500 text-xs whitespace-nowrap">{formatDate(val)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_val, row) => (
        <Button variant="danger" size="sm" onClick={() => handleDeleteReview(row.id)}>
          <TrashIcon />
          <span className="ml-1">Delete</span>
        </Button>
      ),
    },
  ];

  const renderReviews = () => (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Recent Reviews</h2>
      <DataTable
        columns={reviewColumns}
        data={recentReviews}
        emptyMessage="No reviews found."
      />
    </div>
  );

  /* ═══════════════════════════════════════════════════════════════════════ */
  /*  TAGS TAB                                                             */
  /* ═══════════════════════════════════════════════════════════════════════ */
  const renderTags = () => (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-slate-800">Tag Management</h2>

      {/* Create new tag */}
      <Card>
        <div className="flex flex-col sm:flex-row items-end gap-3">
          <div className="flex-1 w-full">
            <FormField
              label="New Tag"
              name="newTag"
              value={newTagName}
              onChange={(e) => {
                setNewTagName(e.target.value);
                if (newTagError) setNewTagError('');
              }}
              error={newTagError}
              placeholder="Enter tag name"
              required
            />
          </div>
          <Button variant="primary" size="md" onClick={handleCreateTag} className="whitespace-nowrap">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="w-4 h-4 mr-1">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Tag
          </Button>
        </div>
      </Card>

      {/* Tag list */}
      {tags.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-400 text-center py-4">No tags found. Create one above.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tags.map((tag) => {
            const isEditing = editingTagId === tag.id;
            const recipeCount = tagRecipeCountMap[tag.id] || 0;

            return (
              <Card key={tag.id} className="flex flex-col">
                {isEditing ? (
                  <div className="space-y-3">
                    <FormField
                      label="Edit Tag Name"
                      name={`editTag-${tag.id}`}
                      value={editingTagName}
                      onChange={(e) => {
                        setEditingTagName(e.target.value);
                        if (editingTagError) setEditingTagError('');
                      }}
                      error={editingTagError}
                      required
                    />
                    <div className="flex items-center gap-2">
                      <Button variant="primary" size="sm" onClick={handleSaveEditTag}>
                        Save
                      </Button>
                      <Button variant="ghost" size="sm" onClick={handleCancelEditTag}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{tag.name}</p>
                      <p className="text-xs text-slate-500">
                        {recipeCount} {recipeCount === 1 ? 'recipe' : 'recipes'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditTag(tag)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-orange-600 hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 transition-colors duration-150"
                        aria-label={`Edit tag ${tag.name}`}
                      >
                        <EditIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTag(tag.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors duration-150"
                        aria-label={`Delete tag ${tag.name}`}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );

  /* ═══════════════════════════════════════════════════════════════════════ */
  /*  USERS TAB                                                            */
  /* ═══════════════════════════════════════════════════════════════════════ */
  const userColumns = [
    {
      key: 'username',
      label: 'Username',
      render: (val) => <span className="font-medium text-slate-800">{val}</span>,
    },
    {
      key: 'displayName',
      label: 'Display Name',
      render: (val) => <span className="text-slate-700">{val}</span>,
    },
    {
      key: 'email',
      label: 'Email',
      render: (val) => <span className="text-slate-600 text-xs">{val}</span>,
    },
    {
      key: 'role',
      label: 'Role',
      render: (val) => (
        <StatusBadge variant={val === 'admin' ? 'admin' : 'user'}>
          {val === 'admin' ? 'Admin' : 'User'}
        </StatusBadge>
      ),
    },
    {
      key: 'memberSince',
      label: 'Member Since',
      render: (val) => <span className="text-slate-500 text-xs whitespace-nowrap">{formatDate(val)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_val, row) => {
        const isSelf = row.id === currentUser?.id;
        const isSeededAdmin = row.id === ADMIN_USER_ID;
        const isDisabled = isSelf || isSeededAdmin;

        return (
          <Button
            variant="danger"
            size="sm"
            onClick={() => handleDeleteUser(row.id)}
            disabled={isDisabled}
          >
            <TrashIcon />
            <span className="ml-1">Delete</span>
          </Button>
        );
      },
    },
  ];

  const renderUsers = () => (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">User Management</h2>
      <DataTable
        columns={userColumns}
        data={users}
        emptyMessage="No users found."
      />
    </div>
  );

  /* ═══════════════════════════════════════════════════════════════════════ */
  /*  TAB CONTENT ROUTER                                                   */
  /* ═══════════════════════════════════════════════════════════════════════ */
  const TAB_CONTENT_MAP = {
    overview: renderOverview,
    reviews: renderReviews,
    tags: renderTags,
    users: renderUsers,
  };

  const renderActiveTab = TAB_CONTENT_MAP[activeTab] || renderOverview;

  /* ═══════════════════════════════════════════════════════════════════════ */
  /*  MAIN RENDER                                                          */
  /* ═══════════════════════════════════════════════════════════════════════ */
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Manage recipes, reviews, tags, and users.</p>
      </div>

      {/* Tabs */}
      <Tabs tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Tab content */}
      <div role="tabpanel" aria-label={`${activeTab} tab content`}>
        {renderActiveTab()}
      </div>

      {/* Shared confirm dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmLabel={confirmConfig.confirmLabel}
        variant="danger"
      />
    </div>
  );
}
