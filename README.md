# 🍳 FlavorVault — Recipe Sharing Platform

## Overview

FlavorVault is a static, responsive recipe sharing platform for home cooks and admin moderators. Built with Vite + React JS + Tailwind CSS, all data persisted in localStorage.

## Tech Stack

- **Vite + React JS** (JavaScript/JSX)
- **Tailwind CSS** for styling
- **localStorage** for data persistence
- **React Router** for navigation
- **Deployed on Vercel** as a static site

## Features

- User registration and login (mocked)
- Recipe CRUD with ownership checks
- Browse, search, filter, sort recipes
- Star ratings and text reviews
- Personal favorites collection
- Admin moderation dashboard
- Responsive design with mobile support

## Getting Started

```bash
npm install
npm run dev      # Start dev server
npm run build    # Production build
npm run preview  # Preview production build
```

## Seed Data

On first load, the app seeds demo data including:

- **Admin account**: username `admin`, password `admin123`
- 3 regular user accounts
- 8 sample recipes with tags
- Sample reviews and favorites

## Project Structure

```
flavorvault/
├── public/
│   ├── favicon.ico
│   └── favicon.svg
├── src/
│   ├── components/        # Reusable UI components (Navbar, RecipeCard, etc.)
│   ├── pages/             # Page-level components (Login, Register, Recipes, etc.)
│   ├── data/              # Mock data fixtures and seed logic
│   ├── utils/             # Utility helpers (validation, PII masking, date formatting)
│   ├── App.jsx            # Root application component with routing
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles and Tailwind directives
├── .env.example           # Environment variable template
├── .gitignore
├── eslint.config.js       # ESLint flat config
├── index.html             # HTML entry point
├── package.json
├── postcss.config.js      # PostCSS with Tailwind and Autoprefixer
├── tailwind.config.js     # Tailwind CSS configuration with custom theme
├── vercel.json            # Vercel SPA rewrite rules
├── vite.config.js         # Vite configuration
└── README.md
```

## Deployment

Deploy to Vercel:

1. Connect your repository to [Vercel](https://vercel.com).
2. Set the framework preset to **Vite**.
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Deploy — Vercel will handle the rest with global CDN distribution.

The included `vercel.json` configures SPA rewrites so all routes resolve to `index.html`.

## License

This project is private and proprietary.
