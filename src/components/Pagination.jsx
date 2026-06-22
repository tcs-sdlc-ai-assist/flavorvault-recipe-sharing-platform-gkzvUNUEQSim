import React from 'react';
import PropTypes from 'prop-types';
import { Button } from './ui/Button.jsx';

/**
 * Compute the visible page numbers with ellipsis markers.
 * Returns an array of numbers and '…' strings, max 5 page buttons shown.
 * @param {number} currentPage
 * @param {number} totalPages
 * @returns {Array<number|string>}
 */
function getPageRange(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [];

  if (currentPage <= 3) {
    pages.push(1, 2, 3, 4, '…', totalPages);
  } else if (currentPage >= totalPages - 2) {
    pages.push(1, '…', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
  } else {
    pages.push(1, '…', currentPage - 1, currentPage, currentPage + 1, '…', totalPages);
  }

  return pages;
}

/**
 * Pagination — page navigation with prev/next buttons and numbered pages.
 * @param {object} props
 */
export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = getPageRange(currentPage, totalPages);

  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1 mt-6">
      {/* Previous button */}
      <Button
        variant="ghost"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Go to previous page"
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
          className="w-4 h-4"
          aria-hidden="true"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
        <span className="ml-1 hidden sm:inline">Previous</span>
      </Button>

      {/* Page numbers */}
      {pages.map((page, idx) => {
        if (page === '…') {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 py-1 text-sm text-slate-400 select-none"
              aria-hidden="true"
            >
              …
            </span>
          );
        }

        const isActive = page === currentPage;

        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            disabled={isActive}
            aria-current={isActive ? 'page' : undefined}
            aria-label={`Page ${page}`}
            className={`min-w-[2rem] h-8 flex items-center justify-center text-sm font-medium rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${
              isActive
                ? 'bg-orange-500 text-white cursor-default'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {page}
          </button>
        );
      })}

      {/* Next button */}
      <Button
        variant="ghost"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Go to next page"
      >
        <span className="mr-1 hidden sm:inline">Next</span>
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
          className="w-4 h-4"
          aria-hidden="true"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </Button>
    </nav>
  );
}

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
};

export default Pagination;
