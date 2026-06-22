import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import FormField from '../components/ui/FormField.jsx';
import Button from '../components/ui/Button.jsx';
import * as RecipeManager from '../data/RecipeManager.js';
import * as TagManager from '../data/TagManager.js';

/**
 * SVG icon: Plus (for add buttons).
 */
function PlusIcon() {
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
      className="w-4 h-4"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

/**
 * SVG icon: X (for remove buttons).
 */
function XIcon() {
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
      className="w-4 h-4"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/**
 * RecipeFormPage — dual-purpose create/edit recipe form for FlavorVault.
 * If route has :id param → edit mode; otherwise → create mode.
 */
function RecipeFormPage() {
  const { id: recipeId } = useParams();
  const navigate = useNavigate();
  const { currentUser, isLoggedIn, isAdmin } = useAuth();
  const { addToast } = useToast();

  const isEditMode = Boolean(recipeId);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState(['']);
  const [steps, setSteps] = useState(['']);
  const [prepTime, setPrepTime] = useState('');
  const [cookTime, setCookTime] = useState('');
  const [servings, setServings] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [newTagsInput, setNewTagsInput] = useState('');

  // UI state
  const [allTags, setAllTags] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditMode);

  // Auth guard — redirect to /login if not authenticated
  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { replace: true });
    }
  }, [isLoggedIn, navigate]);

  // Load all existing tags
  useEffect(() => {
    try {
      const result = TagManager.getAllTags();
      if (result.success) {
        setAllTags(result.tags);
      }
    } catch {
      // Silently fail — tags are optional
    }
  }, []);

  // Pre-fill form in edit mode
  useEffect(() => {
    if (!isEditMode || !isLoggedIn) return;

    try {
      const result = RecipeManager.getRecipeById(recipeId);
      if (!result.success || !result.recipe) {
        addToast('Recipe not found.', 'error');
        navigate('/recipes', { replace: true });
        return;
      }

      const recipe = result.recipe;

      // Ownership check
      if (recipe.authorId !== currentUser.id && !isAdmin) {
        addToast('You do not have permission to edit this recipe.', 'error');
        navigate('/recipes', { replace: true });
        return;
      }

      setTitle(recipe.title || '');
      setDescription(recipe.description || '');
      setIngredients(
        Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0
          ? recipe.ingredients
          : ['']
      );
      setSteps(
        Array.isArray(recipe.steps) && recipe.steps.length > 0
          ? recipe.steps
          : ['']
      );
      setPrepTime(recipe.prepTime ? String(recipe.prepTime) : '');
      setCookTime(recipe.cookTime ? String(recipe.cookTime) : '');
      setServings(recipe.servings ? String(recipe.servings) : '');
      setSelectedTagIds(Array.isArray(recipe.tagIds) ? recipe.tagIds : []);
    } catch {
      addToast('Failed to load recipe.', 'error');
      navigate('/recipes', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [isEditMode, recipeId, isLoggedIn, currentUser, isAdmin, navigate, addToast]);

  // --- Ingredient helpers ---
  const handleIngredientChange = (index, value) => {
    setIngredients((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const addIngredientRow = () => {
    setIngredients((prev) => [...prev, '']);
  };

  const removeIngredientRow = (index) => {
    if (ingredients.length <= 1) return;
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  };

  // --- Step helpers ---
  const handleStepChange = (index, value) => {
    setSteps((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  };

  const addStepRow = () => {
    setSteps((prev) => [...prev, '']);
  };

  const removeStepRow = (index) => {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((_, i) => i !== index));
  };

  // --- Tag helpers ---
  const toggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  // --- Validation ---
  const validate = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required.';
    }

    const nonEmptyIngredients = ingredients.filter((ing) => ing.trim().length > 0);
    if (nonEmptyIngredients.length === 0) {
      newErrors.ingredients = 'At least one ingredient is required.';
    }

    const nonEmptySteps = steps.filter((s) => s.trim().length > 0);
    if (nonEmptySteps.length === 0) {
      newErrors.steps = 'At least one step is required.';
    }

    if (prepTime !== '' && (isNaN(Number(prepTime)) || Number(prepTime) <= 0)) {
      newErrors.prepTime = 'Prep time must be a positive number.';
    }

    if (cookTime !== '' && (isNaN(Number(cookTime)) || Number(cookTime) <= 0)) {
      newErrors.cookTime = 'Cook time must be a positive number.';
    }

    if (servings !== '' && (isNaN(Number(servings)) || Number(servings) <= 0 || !Number.isInteger(Number(servings)))) {
      newErrors.servings = 'Servings must be a positive whole number.';
    }

    return newErrors;
  };

  // --- Resolve tags (merge selected + typed, deduplicate) ---
  const resolveTagIds = () => {
    const finalTagIds = [...selectedTagIds];

    if (newTagsInput.trim()) {
      const typedNames = newTagsInput
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      for (const name of typedNames) {
        // Check if this tag already exists (case-insensitive)
        const existing = allTags.find(
          (tag) => tag.name.toLowerCase() === name.toLowerCase()
        );

        if (existing) {
          if (!finalTagIds.includes(existing.id)) {
            finalTagIds.push(existing.id);
          }
        } else {
          // Create new tag
          const result = TagManager.createTag(name);
          if (result.success && result.tag) {
            finalTagIds.push(result.tag.id);
            // Update local allTags so subsequent lookups find it
            setAllTags((prev) => [...prev, result.tag]);
          }
        }
      }
    }

    // Deduplicate
    return [...new Set(finalTagIds)];
  };

  // --- Submit ---
  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const tagIds = resolveTagIds();

      const formData = {
        title: title.trim(),
        description: description.trim(),
        ingredients: ingredients.filter((ing) => ing.trim().length > 0).map((ing) => ing.trim()),
        steps: steps.filter((s) => s.trim().length > 0).map((s) => s.trim()),
        prepTime: prepTime ? Number(prepTime) : 0,
        cookTime: cookTime ? Number(cookTime) : 0,
        servings: servings ? Number(servings) : 1,
        tagIds,
      };

      let result;
      if (isEditMode) {
        result = RecipeManager.editRecipe(recipeId, formData, currentUser.id);
      } else {
        result = RecipeManager.createRecipe(formData, currentUser.id);
      }

      if (result.success) {
        const savedId = isEditMode ? recipeId : result.recipe?.id;
        addToast(
          isEditMode ? 'Recipe updated successfully!' : 'Recipe created successfully!',
          'success'
        );
        navigate(`/recipes/${savedId}`);
      } else {
        const serverErrors = result.errors || ['An error occurred while saving.'];
        setErrors({ form: serverErrors.join(' ') });
        addToast(serverErrors[0], 'error');
      }
    } catch {
      setErrors({ form: 'An unexpected error occurred.' });
      addToast('An unexpected error occurred.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // --- Cancel ---
  const handleCancel = () => {
    navigate(-1);
  };

  // Don't render form until auth is confirmed
  if (!isLoggedIn) {
    return null;
  }

  // Loading skeleton for edit mode
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/3" />
          <div className="h-10 bg-slate-200 rounded" />
          <div className="h-24 bg-slate-200 rounded" />
          <div className="h-10 bg-slate-200 rounded" />
          <div className="h-10 bg-slate-200 rounded" />
          <div className="h-10 bg-slate-200 rounded" />
        </div>
      </div>
    );
  }

  const inputBaseClasses =
    'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-shadow duration-150';

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Page title */}
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-6">
        {isEditMode ? 'Edit Recipe' : 'Create New Recipe'}
      </h1>

      {/* Form-level error */}
      {errors.form && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm"
        >
          {errors.form}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* ---- Title ---- */}
        <FormField
          label="Title"
          name="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          required
          placeholder="e.g. Grandma's Chocolate Cake"
        />

        {/* ---- Description ---- */}
        <FormField
          label="Description"
          name="description"
          type="textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="A brief description of your recipe..."
          rows={3}
        />

        {/* ---- Ingredients (dynamic rows) ---- */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-slate-700">
            Ingredients
            <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>
          </legend>

          {ingredients.map((ingredient, index) => (
            <div key={index} className="flex items-center gap-2">
              <label htmlFor={`ingredient-${index}`} className="sr-only">
                Ingredient {index + 1}
              </label>
              <input
                id={`ingredient-${index}`}
                type="text"
                value={ingredient}
                onChange={(e) => handleIngredientChange(index, e.target.value)}
                placeholder={`Ingredient ${index + 1}`}
                aria-required={index === 0}
                aria-invalid={index === 0 && !!errors.ingredients}
                aria-describedby={index === 0 && errors.ingredients ? 'ingredients-error' : undefined}
                className={`${inputBaseClasses} ${index === 0 && errors.ingredients ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              />
              <button
                type="button"
                onClick={() => removeIngredientRow(index)}
                disabled={ingredients.length <= 1}
                aria-label={`Remove ingredient ${index + 1}`}
                className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
              >
                <XIcon />
              </button>
            </div>
          ))}

          {errors.ingredients && (
            <p id="ingredients-error" role="alert" className="text-xs text-red-600">
              {errors.ingredients}
            </p>
          )}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addIngredientRow}
            className="gap-1"
          >
            <PlusIcon />
            Add Ingredient
          </Button>
        </fieldset>

        {/* ---- Steps (dynamic rows) ---- */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-slate-700">
            Steps
            <span className="text-red-500 ml-0.5" aria-hidden="true">*</span>
          </legend>

          {steps.map((step, index) => (
            <div key={index} className="flex items-start gap-2">
              <span
                className="flex-shrink-0 w-7 h-7 mt-1.5 flex items-center justify-center rounded-full bg-orange-100 text-orange-600 text-xs font-bold"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="flex-1">
                <label htmlFor={`step-${index}`} className="sr-only">
                  Step {index + 1}
                </label>
                <textarea
                  id={`step-${index}`}
                  value={step}
                  onChange={(e) => handleStepChange(index, e.target.value)}
                  placeholder={`Describe step ${index + 1}...`}
                  rows={2}
                  aria-required={index === 0}
                  aria-invalid={index === 0 && !!errors.steps}
                  aria-describedby={index === 0 && errors.steps ? 'steps-error' : undefined}
                  className={`${inputBaseClasses} ${index === 0 && errors.steps ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
                />
              </div>
              <button
                type="button"
                onClick={() => removeStepRow(index)}
                disabled={steps.length <= 1}
                aria-label={`Remove step ${index + 1}`}
                className="p-2 mt-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors duration-150"
              >
                <XIcon />
              </button>
            </div>
          ))}

          {errors.steps && (
            <p id="steps-error" role="alert" className="text-xs text-red-600">
              {errors.steps}
            </p>
          )}

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addStepRow}
            className="gap-1"
          >
            <PlusIcon />
            Add Step
          </Button>
        </fieldset>

        {/* ---- Time & Servings row ---- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField
            label="Prep Time (min)"
            name="prepTime"
            type="text"
            value={prepTime}
            onChange={(e) => setPrepTime(e.target.value)}
            error={errors.prepTime}
            placeholder="e.g. 15"
          />
          <FormField
            label="Cook Time (min)"
            name="cookTime"
            type="text"
            value={cookTime}
            onChange={(e) => setCookTime(e.target.value)}
            error={errors.cookTime}
            placeholder="e.g. 30"
          />
          <FormField
            label="Servings"
            name="servings"
            type="text"
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            error={errors.servings}
            placeholder="e.g. 4"
          />
        </div>

        {/* ---- Tags ---- */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-slate-700">Tags</legend>

          {/* Existing tags as clickable pills */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Available tags">
              {allTags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-orange-500 ${
                      isSelected
                        ? 'bg-orange-500 text-white border-orange-500 hover:bg-orange-600'
                        : 'bg-white text-slate-600 border-slate-300 hover:border-orange-400 hover:text-orange-600'
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* New tags text input */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="field-newTags" className="text-xs text-slate-500">
              Add new tags (comma-separated)
            </label>
            <input
              id="field-newTags"
              type="text"
              value={newTagsInput}
              onChange={(e) => setNewTagsInput(e.target.value)}
              placeholder="e.g. gluten-free, quick meals, holiday"
              className={inputBaseClasses}
            />
          </div>
        </fieldset>

        {/* ---- Action buttons ---- */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-slate-200">
          <Button
            type="button"
            variant="ghost"
            onClick={handleCancel}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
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
                  className="w-4 h-4 animate-spin"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                {isEditMode ? 'Saving...' : 'Creating...'}
              </span>
            ) : (
              isEditMode ? 'Save Changes' : 'Create Recipe'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default RecipeFormPage;
