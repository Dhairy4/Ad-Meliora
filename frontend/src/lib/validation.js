/**
 * Shared validation helpers for Book a Call and Start a Project forms & APIs.
 */

/**
 * Validates an email address string.
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidEmail(value) {
  if (typeof value !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * Validates a phone number (requires 7 to 15 digits, allowing +, spaces, hyphens, parentheses).
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidPhone(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!/^[+\d\s().-]+$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

/**
 * Validates the Book a Call payload ("give your number, we will call you").
 * @param {{ name?: unknown, phone?: unknown }} payload
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validateBookCall(payload = {}) {
  const errors = {};
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';

  if (!name) {
    errors.name = 'Please enter your name.';
  }
  if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates the Start a Project payload (name, lookingFor, phone, email).
 * @param {{ name?: unknown, lookingFor?: unknown, phone?: unknown, email?: unknown }} payload
 * @returns {{ valid: boolean, errors: Record<string, string> }}
 */
export function validateStartProject(payload = {}) {
  const errors = {};
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const lookingFor =
    typeof payload.lookingFor === 'string' ? payload.lookingFor.trim() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';

  if (!name) {
    errors.name = 'Please enter your name.';
  }
  if (!lookingFor) {
    errors.lookingFor = 'Please tell us what you are looking for.';
  }
  if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
