import React from 'react';
import PropTypes from 'prop-types';

/**
 * Reusable Card primitive with optional header and footer sections.
 */
export function Card({ children, className = '', header, footer }) {
  return (
    <div
      className={`bg-white rounded-xl shadow-card border border-slate-200 transition-shadow duration-200 hover:shadow-card-hover ${className}`.trim()}
    >
      {header && (
        <div className="px-6 py-4 border-b border-slate-200">{header}</div>
      )}
      <div className="px-6 py-4">{children}</div>
      {footer && (
        <div className="px-6 py-4 border-t border-slate-200">{footer}</div>
      )}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  header: PropTypes.node,
  footer: PropTypes.node,
};

export default Card;
