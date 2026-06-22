/**
 * FlavorVault — Mock seed data for localStorage initialization.
 * All IDs are stable strings. All dates are relative to REFERENCE_DATE (2024-06-13).
 */

import { hashPassword, getRelativeDate } from '../utils/helpers.js';

/**
 * Seed users — 1 admin + 3 regular users.
 * @type {Array<Object>}
 */
export const SEED_USERS = [
  {
    id: 'user-admin',
    displayName: 'Chef Admin',
    email: 'admin@flavorvault.demo',
    username: 'admin',
    passwordHash: hashPassword('admin123'),
    role: 'admin',
    memberSince: getRelativeDate(-180),
  },
  {
    id: 'user-jane',
    displayName: 'Jane Cooper',
    email: 'jane@flavorvault.demo',
    username: 'janecooper',
    passwordHash: hashPassword('jane1234'),
    role: 'user',
    memberSince: getRelativeDate(-120),
  },
  {
    id: 'user-marcus',
    displayName: 'Marcus Lee',
    email: 'marcus@flavorvault.demo',
    username: 'marcuslee',
    passwordHash: hashPassword('marcus1234'),
    role: 'user',
    memberSince: getRelativeDate(-90),
  },
  {
    id: 'user-sofia',
    displayName: 'Sofia Ramirez',
    email: 'sofia@flavorvault.demo',
    username: 'sofiaramirez',
    passwordHash: hashPassword('sofia1234'),
    role: 'user',
    memberSince: getRelativeDate(-45),
  },
];

/**
 * Seed tags — 6 recipe categories.
 * @type {Array<Object>}
 */
export const SEED_TAGS = [
  { id: 'tag-breakfast', name: 'Breakfast' },
  { id: 'tag-lunch', name: 'Lunch' },
  { id: 'tag-dinner', name: 'Dinner' },
  { id: 'tag-dessert', name: 'Dessert' },
  { id: 'tag-vegetarian', name: 'Vegetarian' },
  { id: 'tag-quick-meals', name: 'Quick Meals' },
];

/**
 * Seed recipes — 8 recipes with varied data.
 * @type {Array<Object>}
 */
export const SEED_RECIPES = [
  {
    id: 'recipe-1',
    title: 'Classic Pancakes',
    description: 'Fluffy golden pancakes perfect for a lazy weekend breakfast.',
    ingredients: [
      '1 1/2 cups all-purpose flour',
      '3 1/2 tsp baking powder',
      '1 cup milk',
      '1 egg',
      '3 tbsp melted butter',
    ],
    steps: [
      'Sift flour and baking powder together in a large bowl.',
      'Make a well in the center and pour in milk, egg, and melted butter.',
      'Mix until smooth.',
      'Heat a griddle over medium-high heat and pour batter to form pancakes.',
      'Cook until bubbles form, then flip and cook until golden brown.',
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    tagIds: ['tag-breakfast', 'tag-vegetarian'],
    authorId: 'user-jane',
    createdAt: getRelativeDate(-60),
    updatedAt: getRelativeDate(-60),
  },
  {
    id: 'recipe-2',
    title: 'Grilled Chicken Salad',
    description: 'A fresh and healthy salad topped with juicy grilled chicken.',
    ingredients: [
      '2 boneless chicken breasts',
      '4 cups mixed greens',
      '1 cup cherry tomatoes',
      '1/2 cup croutons',
      '1/4 cup Caesar dressing',
    ],
    steps: [
      'Season chicken breasts with salt, pepper, and olive oil.',
      'Grill chicken over medium heat for 6-7 minutes per side.',
      'Let chicken rest for 5 minutes, then slice.',
      'Toss greens, tomatoes, and croutons in a large bowl.',
      'Top with sliced chicken and drizzle with dressing.',
    ],
    prepTime: 15,
    cookTime: 15,
    servings: 2,
    tagIds: ['tag-lunch', 'tag-quick-meals'],
    authorId: 'user-marcus',
    createdAt: getRelativeDate(-50),
    updatedAt: getRelativeDate(-48),
  },
  {
    id: 'recipe-3',
    title: 'Chocolate Lava Cake',
    description: 'Rich and decadent chocolate cake with a molten center.',
    ingredients: [
      '4 oz dark chocolate',
      '1/2 cup butter',
      '1 cup powdered sugar',
      '2 eggs',
      '6 tbsp flour',
    ],
    steps: [
      'Preheat oven to 425°F. Grease ramekins.',
      'Melt chocolate and butter together in a microwave-safe bowl.',
      'Stir in powdered sugar, then whisk in eggs.',
      'Fold in flour and divide batter among ramekins.',
      'Bake for 12-14 minutes until edges are firm but center is soft.',
    ],
    prepTime: 15,
    cookTime: 14,
    servings: 4,
    tagIds: ['tag-dessert'],
    authorId: 'user-admin',
    createdAt: getRelativeDate(-45),
    updatedAt: getRelativeDate(-45),
  },
  {
    id: 'recipe-4',
    title: 'Veggie Stir Fry',
    description: 'A colorful medley of vegetables tossed in a savory soy-ginger sauce.',
    ingredients: [
      '2 cups broccoli florets',
      '1 red bell pepper, sliced',
      '1 cup snap peas',
      '3 tbsp soy sauce',
      '1 tbsp fresh ginger, minced',
    ],
    steps: [
      'Heat oil in a wok over high heat.',
      'Add broccoli and bell pepper; stir fry for 3 minutes.',
      'Add snap peas and ginger; cook for 2 more minutes.',
      'Pour in soy sauce and toss to coat evenly.',
      'Serve immediately over steamed rice.',
    ],
    prepTime: 10,
    cookTime: 8,
    servings: 3,
    tagIds: ['tag-dinner', 'tag-vegetarian', 'tag-quick-meals'],
    authorId: 'user-sofia',
    createdAt: getRelativeDate(-40),
    updatedAt: getRelativeDate(-38),
  },
  {
    id: 'recipe-5',
    title: 'Spaghetti Bolognese',
    description: 'A hearty Italian classic with a rich meat sauce.',
    ingredients: [
      '1 lb ground beef',
      '1 can crushed tomatoes',
      '1 onion, diced',
      '3 cloves garlic, minced',
    ],
    steps: [
      'Brown ground beef in a large pot over medium heat.',
      'Add onion and garlic; sauté until softened.',
      'Stir in crushed tomatoes and simmer for 30 minutes.',
    ],
    prepTime: 10,
    cookTime: 40,
    servings: 4,
    tagIds: ['tag-dinner'],
    authorId: 'user-jane',
    createdAt: getRelativeDate(-35),
    updatedAt: getRelativeDate(-35),
  },
  {
    id: 'recipe-6',
    title: 'Avocado Toast',
    description: 'Simple yet satisfying avocado toast with a hint of lemon.',
    ingredients: [
      '2 slices sourdough bread',
      '1 ripe avocado',
      '1 tbsp lemon juice',
    ],
    steps: [
      'Toast the sourdough slices until golden.',
      'Mash avocado with lemon juice, salt, and pepper.',
      'Spread avocado mixture on toast and serve.',
    ],
    prepTime: 5,
    cookTime: 3,
    servings: 1,
    tagIds: ['tag-breakfast', 'tag-vegetarian', 'tag-quick-meals'],
    authorId: 'user-marcus',
    createdAt: getRelativeDate(-28),
    updatedAt: getRelativeDate(-28),
  },
  {
    id: 'recipe-7',
    title: 'Beef Tacos',
    description: 'Seasoned beef tacos loaded with fresh toppings.',
    ingredients: [
      '1 lb ground beef',
      '1 packet taco seasoning',
      '8 taco shells',
      '1 cup shredded lettuce',
      '1/2 cup shredded cheese',
    ],
    steps: [
      'Brown ground beef in a skillet and drain excess fat.',
      'Add taco seasoning and water; simmer for 5 minutes.',
      'Warm taco shells in the oven.',
      'Fill shells with beef and top with lettuce and cheese.',
    ],
    prepTime: 10,
    cookTime: 15,
    servings: 4,
    tagIds: ['tag-dinner', 'tag-quick-meals'],
    authorId: 'user-admin',
    createdAt: getRelativeDate(-20),
    updatedAt: getRelativeDate(-18),
  },
  {
    id: 'recipe-8',
    title: 'Berry Smoothie Bowl',
    description: 'A refreshing smoothie bowl topped with granola and fresh berries.',
    ingredients: [
      '1 cup frozen mixed berries',
      '1 banana',
      '1/2 cup Greek yogurt',
      '1/4 cup granola',
    ],
    steps: [
      'Blend frozen berries, banana, and yogurt until thick and smooth.',
      'Pour into a bowl.',
      'Top with granola and fresh berries.',
    ],
    prepTime: 5,
    cookTime: 0,
    servings: 1,
    tagIds: ['tag-breakfast', 'tag-vegetarian'],
    authorId: 'user-sofia',
    createdAt: getRelativeDate(-10),
    updatedAt: getRelativeDate(-10),
  },
];

/**
 * Seed reviews — 5 reviews across different recipes and users.
 * @type {Array<Object>}
 */
export const SEED_REVIEWS = [
  {
    id: 'review-1',
    recipeId: 'recipe-1',
    userId: 'user-marcus',
    rating: 5,
    text: 'Best pancakes I have ever made! So fluffy and delicious.',
    createdAt: getRelativeDate(-55),
  },
  {
    id: 'review-2',
    recipeId: 'recipe-3',
    userId: 'user-jane',
    rating: 4,
    text: 'Amazing lava cake. The center was perfectly gooey.',
    createdAt: getRelativeDate(-40),
  },
  {
    id: 'review-3',
    recipeId: 'recipe-2',
    userId: 'user-sofia',
    rating: 3,
    text: 'Good salad but I would add more dressing next time.',
    createdAt: getRelativeDate(-30),
  },
  {
    id: 'review-4',
    recipeId: 'recipe-5',
    userId: 'user-admin',
    rating: 5,
    text: 'Classic comfort food. My family loved it!',
    createdAt: getRelativeDate(-25),
  },
  {
    id: 'review-5',
    recipeId: 'recipe-4',
    userId: 'user-jane',
    rating: 1,
    text: 'Not enough flavor for my taste. Needs more seasoning.',
    createdAt: getRelativeDate(-15),
  },
];

/**
 * Seed favorites — 2 favorite records for different users.
 * @type {Array<Object>}
 */
export const SEED_FAVORITES = [
  {
    id: 'fav-1',
    userId: 'user-jane',
    recipeId: 'recipe-3',
    createdAt: getRelativeDate(-38),
  },
  {
    id: 'fav-2',
    userId: 'user-marcus',
    recipeId: 'recipe-1',
    createdAt: getRelativeDate(-50),
  },
];
