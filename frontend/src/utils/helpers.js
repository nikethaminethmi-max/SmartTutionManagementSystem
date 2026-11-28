/**
 * Format a date string to DD/MM/YYYY format.
 * @param {string} dateString - An ISO date string or parseable date
 * @returns {string} Formatted date string
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format a phone number to Sri Lankan display format (07X XXX XXXX).
 * @param {string} phone - Raw phone number
 * @returns {string} Formatted phone number
 */
export function formatPhone(phone) {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  let local = cleaned;
  if (local.startsWith('94')) {
    local = '0' + local.slice(2);
  }
  if (local.length === 10 && local.startsWith('07')) {
    return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
  }
  return phone;
}

/**
 * Validate a Sri Lankan phone number.
 * Accepts formats: 07X XXXXXXX or +94 7X XXXXXXX
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Whether the phone number is valid
 */
export function validatePhone(phone) {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-()]/g, '');
  const localPattern = /^07[0-9]{8}$/;
  const intlPattern = /^\+947[0-9]{8}$/;
  return localPattern.test(cleaned) || intlPattern.test(cleaned);
}

/**
 * Validate an email address using a basic regex pattern.
 * @param {string} email - Email to validate
 * @returns {boolean} Whether the email is valid
 */
export function validateEmail(email) {
  if (!email) return false;
  const pattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return pattern.test(email.trim());
}

/**
 * Generate a student ID in the format ST-2026-XXXX.
 * @param {number} index - The numeric index to use
 * @returns {string} Formatted student ID
 */
export function generateStudentId(index) {
  const paddedIndex = String(index).padStart(4, '0');
  return `ST-2026-${paddedIndex}`;
}

/**
 * Join class names, filtering out falsy values.
 * @param {...(string|false|null|undefined)} classes - Class names to join
 * @returns {string} Combined class string
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Truncate a string to the given length and append ellipsis.
 * @param {string} str - String to truncate
 * @param {number} length - Maximum length before truncation
 * @returns {string} Truncated string
 */
export function truncate(str, length) {
  if (!str) return '';
  if (str.length <= length) return str;
  return str.slice(0, length) + '…';
}

/**
 * Get the initials from a name (first letter of first and last name).
 * @param {string} name - Full name
 * @returns {string} Initials (uppercase)
 */
export function getInitials(name) {
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
