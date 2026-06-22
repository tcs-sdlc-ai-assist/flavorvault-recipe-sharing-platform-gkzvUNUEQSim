import React, { useState } from 'react';
import PropTypes from 'prop-types';

/**
 * Size → Tailwind dimension lookup map.
 */
const SIZE_MAP = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-7 h-7',
};

/** SVG star path data. */
const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z';

/**
 * Renders a single star SVG — full, half, or empty.
 * @param {'full'|'half'|'empty'} fill
 * @param {string} sizeClass
 * @param {number} index
 */
function StarIcon({ fill, sizeClass, index }) {
  const clipId = `star-half-clip-${index}`;

  if (fill === 'full') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className={`${sizeClass} text-yellow-400 flex-shrink-0`}
        fill="currentColor"
        stroke="none"
        aria-hidden="true"
      >
        <path d={STAR_PATH} />
      </svg>
    );
  }

  if (fill === 'half') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className={`${sizeClass} flex-shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="0" y="0" width="12" height="24" />
          </clipPath>
        </defs>
        {/* Empty star background */}
        <path d={STAR_PATH} fill="currentColor" className="text-slate-300" />
        {/* Filled half */}
        <path d={STAR_PATH} fill="currentColor" className="text-yellow-400" clipPath={`url(#${clipId})`} />
      </svg>
    );
  }

  // empty
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      className={`${sizeClass} text-slate-300 flex-shrink-0`}
      fill="currentColor"
      stroke="none"
      aria-hidden="true"
    >
      <path d={STAR_PATH} />
    </svg>
  );
}

StarIcon.propTypes = {
  fill: PropTypes.oneOf(['full', 'half', 'empty']).isRequired,
  sizeClass: PropTypes.string.isRequired,
  index: PropTypes.number.isRequired,
};

/**
 * StarRating — display or interactive star rating component.
 * @param {object} props
 */
export function StarRating({ rating = 0, onRate, size = 'md', readonly = true }) {
  const [hoverValue, setHoverValue] = useState(0);
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;

  /**
   * Determine fill type for a given star position (1-based).
   * @param {number} position
   * @param {number} value
   * @returns {'full'|'half'|'empty'}
   */
  const getFill = (position, value) => {
    if (value >= position) return 'full';
    if (value >= position - 0.5) return 'half';
    return 'empty';
  };

  const displayValue = !readonly && hoverValue > 0 ? hoverValue : rating;

  // Display mode (readonly)
  if (readonly) {
    return (
      <div className="inline-flex items-center gap-0.5" role="img" aria-label={`Rating: ${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((pos) => (
          <StarIcon key={pos} fill={getFill(pos, displayValue)} sizeClass={sizeClass} index={pos} />
        ))}
      </div>
    );
  }

  // Input mode (interactive)
  return (
    <div
      className="inline-flex items-center gap-0.5"
      role="radiogroup"
      aria-label="Rate this item"
    >
      {[1, 2, 3, 4, 5].map((pos) => (
        <button
          key={pos}
          type="button"
          role="radio"
          aria-checked={rating === pos}
          aria-label={`${pos} star${pos > 1 ? 's' : ''}`}
          className="cursor-pointer bg-transparent border-none p-0 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-1 rounded transition-transform duration-150 hover:scale-110"
          onClick={() => onRate && onRate(pos)}
          onMouseEnter={() => setHoverValue(pos)}
          onMouseLeave={() => setHoverValue(0)}
        >
          <StarIcon fill={getFill(pos, displayValue)} sizeClass={sizeClass} index={pos} />
        </button>
      ))}
    </div>
  );
}

StarRating.propTypes = {
  rating: PropTypes.number,
  onRate: PropTypes.func,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  readonly: PropTypes.bool,
};

export default StarRating;
