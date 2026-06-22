import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/* ------------------------------------------------------------------ */
/*  SVG Icon helpers (stroke="currentColor", 24×24, aria-hidden)      */
/* ------------------------------------------------------------------ */

/** Frying-pan logo icon */
const LogoIcon = () => (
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
    className="w-7 h-7 text-orange-500"
  >
    <circle cx="10" cy="12" r="7" />
    <path d="M17 12h5" />
    <path d="M7 9c0 0 1-2 3-2s3 2 3 2" />
  </svg>
);

/** Hamburger menu icon (3 lines) */
const MenuIcon = () => (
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
    className="w-6 h-6"
  >
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

/** Close (X) icon */
const CloseIcon = () => (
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
    className="w-6 h-6"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/** User circle icon */
const UserIcon = () => (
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
    className="w-5 h-5"
  >
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/** Chevron-down icon */
const ChevronDownIcon = () => (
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
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Navigation link definitions                                       */
/* ------------------------------------------------------------------ */

/**
 * Build the list of nav links based on auth state.
 * @param {boolean} isLoggedIn
 * @param {boolean} isAdmin
 * @returns {Array<{label: string, to: string}>}
 */
function getNavLinks(isLoggedIn, isAdmin) {
  const links = [{ label: 'Browse Recipes', to: '/recipes' }];

  if (isLoggedIn) {
    links.push({ label: 'Add Recipe', to: '/recipes/new' });
    links.push({ label: 'My Favorites', to: '/profile?tab=favorites' });
  }

  if (isAdmin) {
    links.push({ label: 'Moderation', to: '/admin' });
  }

  return links;
}

/* ------------------------------------------------------------------ */
/*  Navbar component                                                  */
/* ------------------------------------------------------------------ */

/**
 * Sticky top navigation bar with responsive mobile drawer.
 */
export function Navbar() {
  const { currentUser, isLoggedIn, isAdmin, logout } = useAuth();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const dropdownTriggerRef = useRef(null);
  const drawerRef = useRef(null);
  const hamburgerRef = useRef(null);

  const navLinks = getNavLinks(isLoggedIn, isAdmin);

  /* ---- helpers ---- */

  /**
   * Determine if a nav link is active based on current location.
   * @param {string} to
   * @returns {boolean}
   */
  const isActive = useCallback(
    (to) => {
      if (to.includes('?')) {
        return location.pathname + location.search === to;
      }
      return location.pathname === to;
    },
    [location.pathname, location.search],
  );

  const linkClasses = (to) =>
    isActive(to)
      ? 'text-orange-600 font-medium transition-colors duration-150'
      : 'text-slate-600 hover:text-orange-500 transition-colors duration-150';

  /* ---- close dropdown on outside click ---- */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        dropdownTriggerRef.current &&
        !dropdownTriggerRef.current.contains(e.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* ---- body scroll lock for mobile drawer ---- */
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  /* ---- ESC to close mobile drawer ---- */
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        hamburgerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [mobileOpen]);

  /* ---- Focus trap inside mobile drawer ---- */
  useEffect(() => {
    if (!mobileOpen || !drawerRef.current) return undefined;

    const drawer = drawerRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleTrap = (e) => {
      if (e.key !== 'Tab') return;

      const focusable = drawer.querySelectorAll(focusableSelector);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleTrap);

    // Auto-focus the close button
    const firstFocusable = drawer.querySelector(focusableSelector);
    firstFocusable?.focus();

    return () => document.removeEventListener('keydown', handleTrap);
  }, [mobileOpen]);

  /* ---- ESC to close dropdown ---- */
  useEffect(() => {
    if (!dropdownOpen) return undefined;

    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        dropdownTriggerRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [dropdownOpen]);

  /* ---- handlers ---- */

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
  };

  const closeMobile = () => {
    setMobileOpen(false);
    hamburgerRef.current?.focus();
  };

  /* ---- render ---- */

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-nav border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* ---- Left: Logo ---- */}
          <Link
            to="/recipes"
            className="flex items-center gap-2 no-underline focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg"
          >
            <LogoIcon />
            <span className="text-xl font-bold text-slate-800">FlavorVault</span>
          </Link>

          {/* ---- Center: Desktop nav links ---- */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm no-underline ${linkClasses(link.to)} focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded`}
                aria-current={isActive(link.to) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* ---- Right: Desktop auth actions ---- */}
          <div className="hidden md:flex items-center gap-3">
            {!isLoggedIn ? (
              <>
                <Link
                  to="/login"
                  className="text-sm text-slate-600 hover:text-orange-500 no-underline transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded px-2 py-1"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-medium px-4 py-2 rounded-lg no-underline transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                >
                  Register
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  ref={dropdownTriggerRef}
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2 text-sm text-slate-700 hover:text-orange-500 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg px-2 py-1"
                  aria-expanded={dropdownOpen}
                  aria-haspopup="true"
                >
                  <UserIcon />
                  <span className="font-medium">{currentUser?.displayName || 'User'}</span>
                  <ChevronDownIcon />
                </button>

                {dropdownOpen && (
                  <div
                    ref={dropdownRef}
                    className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-card border border-slate-200 py-1 z-50"
                    role="menu"
                    aria-label="User menu"
                  >
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-orange-500 no-underline transition-colors duration-150"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-red-500 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-orange-500"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ---- Hamburger button (mobile) ---- */}
          <button
            ref={hamburgerRef}
            type="button"
            className="md:hidden p-2 text-slate-600 hover:text-orange-500 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {/* ---- Mobile drawer ---- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity duration-200"
            onClick={closeMobile}
            aria-hidden="true"
          />

          {/* Slide-in panel */}
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-nav-title"
            className="fixed top-0 right-0 h-full w-64 bg-white shadow-xl flex flex-col transition-transform duration-300"
          >
            {/* Drawer header */}
            <div className="flex items-center justify-between px-4 h-16 border-b border-slate-200">
              <span id="mobile-nav-title" className="text-lg font-bold text-slate-800">
                Menu
              </span>
              <button
                type="button"
                onClick={closeMobile}
                className="p-2 text-slate-600 hover:text-orange-500 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 rounded-lg"
                aria-label="Close navigation menu"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Drawer links */}
            <nav className="flex-1 overflow-y-auto py-4 px-4" aria-label="Mobile navigation">
              <ul className="space-y-1">
                {navLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className={`block px-3 py-2 rounded-lg text-sm no-underline ${
                        isActive(link.to)
                          ? 'bg-orange-50 text-orange-600 font-medium'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-orange-500'
                      } transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2`}
                      aria-current={isActive(link.to) ? 'page' : undefined}
                      onClick={closeMobile}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Drawer auth actions */}
            <div className="border-t border-slate-200 px-4 py-4">
              {!isLoggedIn ? (
                <div className="space-y-2">
                  <Link
                    to="/login"
                    className="block w-full text-center px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg no-underline hover:bg-slate-50 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                    onClick={closeMobile}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="block w-full text-center px-4 py-2 text-sm bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-medium rounded-lg no-underline transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                    onClick={closeMobile}
                  >
                    Register
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700">
                    <UserIcon />
                    <span className="font-medium truncate">
                      {currentUser?.displayName || 'User'}
                    </span>
                  </div>
                  <Link
                    to="/profile"
                    className="block px-3 py-2 rounded-lg text-sm text-slate-600 no-underline hover:bg-slate-50 hover:text-orange-500 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
                    onClick={closeMobile}
                  >
                    Profile
                  </Link>
                  <button
                    type="button"
                    className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
