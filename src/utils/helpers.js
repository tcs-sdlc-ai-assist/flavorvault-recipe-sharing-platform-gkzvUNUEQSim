/**
 * FlavorVault — Pure JavaScript utility helpers.
 * No external dependencies. All functions are named exports.
 */

/**
 * Reference date used by all mock/seed data (FR-012).
 * @type {string}
 */
export const REFERENCE_DATE = '2024-06-13';

/**
 * Generate a unique string ID.
 * Uses crypto.randomUUID() when available, otherwise falls back to a
 * timestamp + random string combination.
 * @returns {string} A unique identifier string.
 */
export function generateId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Demo-only password "hash". NOT cryptographically secure.
 * Returns a prefixed base-64 encoded string of the password.
 * @param {string} password - The plaintext password.
 * @returns {string} A hashed representation like 'hashed_<base64>'.
 */
export function hashPassword(password) {
  if (typeof password !== 'string') {
    return 'hashed_';
  }
  return 'hashed_' + btoa(password);
}

/**
 * Mask PII values for safe logging / display.
 *
 * @param {string} value - The raw PII value.
 * @param {'email' | 'username' | 'general'} [type='general'] - The kind of PII.
 * @returns {string} The masked value.
 *
 * @example
 * maskPII('john@example.com', 'email')   // 'j***@e***.com'
 * maskPII('janedoe', 'username')          // 'j***'
 * maskPII('some secret', 'general')       // 'so***'
 */
export function maskPII(value, type = 'general') {
  if (typeof value !== 'string' || value.length === 0) {
    return '***';
  }

  if (type === 'email') {
    const atIndex = value.indexOf('@');
    if (atIndex < 1) {
      return '***';
    }
    const localPart = value.substring(0, atIndex);
    const domainFull = value.substring(atIndex + 1);
    const dotIndex = domainFull.lastIndexOf('.');
    if (dotIndex < 1) {
      return localPart.charAt(0) + '***@***';
    }
    const domainName = domainFull.substring(0, dotIndex);
    const tld = domainFull.substring(dotIndex); // includes the dot, e.g. '.com'
    return localPart.charAt(0) + '***@' + domainName.charAt(0) + '***' + tld;
  }

  if (type === 'username') {
    return value.charAt(0) + '***';
  }

  // general
  if (value.length < 2) {
    return '***';
  }
  return value.substring(0, 2) + '***';
}

/**
 * Format an ISO date string to a human-readable format like 'Jun 13, 2024'.
 * @param {string} isoString - An ISO 8601 date string (e.g. '2024-06-13' or '2024-06-13T00:00:00Z').
 * @returns {string} Formatted date string, or 'Invalid Date' on failure.
 */
export function formatDate(isoString) {
  if (typeof isoString !== 'string' || isoString.length === 0) {
    return 'Invalid Date';
  }

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return 'Invalid Date';
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Compute an ISO date string relative to REFERENCE_DATE.
 * Used by seed/mock data generators.
 * @param {number} daysOffset - Number of days to add (negative for past dates).
 * @returns {string} ISO date string in 'YYYY-MM-DD' format.
 */
export function getRelativeDate(daysOffset) {
  const base = new Date(REFERENCE_DATE + 'T00:00:00Z');
  base.setUTCDate(base.getUTCDate() + daysOffset);

  const year = base.getUTCFullYear();
  const month = String(base.getUTCMonth() + 1).padStart(2, '0');
  const day = String(base.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validate an email address format.
 * @param {string} email - The email string to validate.
 * @returns {boolean} True if the email format is valid.
 */
export function validateEmail(email) {
  if (typeof email !== 'string') {
    return false;
  }
  // Standard email regex — covers the vast majority of valid addresses.
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate a username: alphanumeric characters only, 3–20 characters long.
 * @param {string} username - The username string to validate.
 * @returns {boolean} True if the username is valid.
 */
export function validateUsername(username) {
  if (typeof username !== 'string') {
    return false;
  }
  const usernameRegex = /^[a-zA-Z0-9]{3,20}$/;
  return usernameRegex.test(username);
}
