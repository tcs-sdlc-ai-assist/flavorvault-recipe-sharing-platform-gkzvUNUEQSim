import React from 'react';
import PropTypes from 'prop-types';

/**
 * Size → Tailwind dimension class lookup map.
 */
const SIZE_MAP = {
  sm: 'w-5 h-5',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

/**
 * Reusable LoadingSpinner primitive — animated spinning SVG circle.
 */
export function LoadingSpinner({ size = 'md' }) {
  const sizeClasses = SIZE_MAP[size] || SIZE_MAP.md;

  return (
    <div className="flex items-center justify-center" role="status">
      <svg
        className={`animate-spin ${sizeClasses} text-orange-500`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};

export default LoadingSpinner;
