/**
 * Shared validation helpers for Book a Call and Start a Project forms & APIs.
 */

export const LIMITS = {
  name: 100,
  phone: 20,
  email: 254,
  notes: 500,
  preferredTime: 100,
  lookingFor: 1000,
  chatMessage: 2000,
  chatHistory: 20,
};

export const TIME_SLOTS = [
  '9 AM – 12 PM',
  '12 PM – 3 PM',
  '3 PM – 6 PM',
  '6 PM – 9 PM',
];

function tooLong(field, value, max) {
  return typeof value === 'string' && value.trim().length > max
    ? `Please keep ${field} under ${max} characters.`
    : null;
}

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
  } else if (tooLong('your name', name, LIMITS.name)) {
    errors.name = tooLong('your name', name, LIMITS.name);
  }
  if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  } else if (tooLong('your phone number', phone, LIMITS.phone)) {
    errors.phone = tooLong('your phone number', phone, LIMITS.phone);
  }
  if (tooLong('notes', payload.notes, LIMITS.notes)) {
    errors.notes = tooLong('notes', payload.notes, LIMITS.notes);
  }
  if (tooLong('preferred time', payload.preferredTime, LIMITS.preferredTime)) {
    errors.preferredTime = tooLong('preferred time', payload.preferredTime, LIMITS.preferredTime);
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
  } else if (tooLong('your name', name, LIMITS.name)) {
    errors.name = tooLong('your name', name, LIMITS.name);
  }
  if (!lookingFor) {
    errors.lookingFor = 'Please tell us what you are looking for.';
  } else if (tooLong('what you are looking for', lookingFor, LIMITS.lookingFor)) {
    errors.lookingFor = tooLong('what you are looking for', lookingFor, LIMITS.lookingFor);
  }
  if (!isValidPhone(phone)) {
    errors.phone = 'Please enter a valid phone number (7–15 digits).';
  } else if (tooLong('your phone number', phone, LIMITS.phone)) {
    errors.phone = tooLong('your phone number', phone, LIMITS.phone);
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  } else if (tooLong('your email address', email, LIMITS.email)) {
    errors.email = tooLong('your email address', email, LIMITS.email);
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validates chat payload messages ("text" per message, last N kept).
 * @param {unknown} messages
 * @returns {{ valid: boolean, errors: Record<string, string>, messages: Array<{role: unknown, text: string}> }}
 */
export function validateChatMessages(messages) {
  const errors = {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return { valid: false, errors: { messages: 'Please send at least one message.' }, messages: [] };
  }

  const kept = messages.slice(-LIMITS.chatHistory);
  const normalized = kept.map((msg) => ({
    role: msg?.role,
    text: typeof msg?.text === 'string' ? msg.text : '',
  }));

  if (normalized.some((m) => !m.text.trim())) {
    errors.messages = 'Each message must contain some text.';
  } else if (normalized.some((m) => m.text.length > LIMITS.chatMessage)) {
    errors.messages = `Please keep each message under ${LIMITS.chatMessage} characters.`;
  }

  return { valid: Object.keys(errors).length === 0, errors, messages: normalized };
}
