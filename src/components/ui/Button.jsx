import React from 'react';
import PropTypes from 'prop-types';

/**
 * Variant → Tailwind class lookup map.
 */
const VARIANT_MAP = {
  primary:
    'bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white focus:ring-orange-500',
  secondary:
    'bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-white focus:ring-teal-500',
  danger:
    'bg-red-500 hover:bg-red-600 active:bg-red-700 text-white focus:ring-red-500',
  ghost:
    'bg-transparent hover:bg-slate-100 active:bg-slate-200 text-slate-700 focus:ring-slate-400',
};

/**
 * Size → Tailwind class lookup map.
 */
const SIZE_MAP = {
  sm: 'text-xs px-3 py-1.5',
  md: 'text-sm px-4 py-2',
  lg: 'text-base px-6 py-3',
};

/**
 * Reusable Button primitive with variant and size support.
 * @param {object} props
 */
export function Button({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  disabled = false,
  type = 'button',
  className = '',
}) {
  const base =
    'inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const classes = `${base} ${VARIANT_MAP[variant] || VARIANT_MAP.primary} ${SIZE_MAP[size] || SIZE_MAP.md} ${className}`.trim();

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'danger', 'ghost']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  children: PropTypes.node.isRequired,
  onClick: PropTypes.func,
  disabled: PropTypes.bool,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  className: PropTypes.string,
};

export default Button;
