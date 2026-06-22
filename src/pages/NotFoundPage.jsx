import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';

/**
 * NotFoundPage — friendly 404 page for FlavorVault.
 */
function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
      {/* Magnifying-glass SVG illustration */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-32 h-32 text-slate-400"
        aria-hidden="true"
      >
        <circle cx={11} cy={11} r={7} />
        <line x1={16.5} y1={16.5} x2={22} y2={22} />
        {/* Small "?" inside the lens */}
        <text
          x={11}
          y={13}
          textAnchor="middle"
          fontSize={6}
          fill="currentColor"
          stroke="none"
          fontWeight="bold"
        >
          ?
        </text>
      </svg>

      <h1 className="text-6xl font-bold text-slate-300">404</h1>

      <h2 className="text-2xl font-semibold text-slate-700">Page Not Found</h2>

      <p className="text-slate-500 text-center max-w-md">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>

      <Link to="/recipes">
        <Button variant="primary">Browse Recipes</Button>
      </Link>
    </div>
  );
}

export default NotFoundPage;
