import React from 'react';
import PropTypes from 'prop-types';

/**
 * Variant → Tailwind color class lookup map.
 */
const VARIANT_MAP = {
  admin: 'bg-orange-100 text-orange-700',
  user: 'bg-teal-100 text-teal-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-700',
  error: 'bg-red-100 text-red-700',
};

/**
 * Reusable StatusBadge primitive — small colored pill for status indicators.
 */
export function StatusBadge({ variant = 'success', children }) {
  const colorClasses = VARIANT_MAP[variant] || VARIANT_MAP.success;

  return (
    <span
      role="status"
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colorClasses}`}
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  variant: PropTypes.oneOf(['admin', 'user', 'success', 'warning', 'error']),
  children: PropTypes.node.isRequired,
};

export default StatusBadge;
