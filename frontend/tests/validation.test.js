import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidEmail,
  isValidPhone,
  validateBookCall,
  validateStartProject,
  validateChatMessages,
  LIMITS,
} from '../src/lib/validation.js';
import {
  checkRateLimit,
  getClientIp,
  RATE_LIMITS,
} from '../src/lib/rate-limit.js';
import {
  CONTACT_CHANNELS,
  FOOTER_SOCIALS,
} from '../src/lib/contact.js';

test('isValidEmail accepts valid emails and rejects invalid ones', () => {
  assert.equal(isValidEmail('founder@admeliora.com'), true);
  assert.equal(isValidEmail('invalid-email'), false);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail(null), false);
});

test('isValidPhone accepts 7-15 digit phone numbers and rejects invalid ones', () => {
  assert.equal(isValidPhone('+91 98765 43210'), true);
  assert.equal(isValidPhone('1234567'), true);
  assert.equal(isValidPhone('123'), false);
  assert.equal(isValidPhone('abc-def-ghij'), false);
  assert.equal(isValidPhone(''), false);
});

test('validateBookCall requires name and valid phone number', () => {
  assert.deepEqual(
    validateBookCall({ name: 'Aarav', phone: '+91 98765 43210' }),
    { valid: true, errors: {} }
  );

  const missing = validateBookCall({ name: '', phone: '123' });
  assert.equal(missing.valid, false);
  assert.ok(missing.errors.name);
  assert.ok(missing.errors.phone);
});

test('validateStartProject requires name, lookingFor, phone, and email', () => {
  assert.deepEqual(
    validateStartProject({
      name: 'Maya',
      lookingFor: 'Custom AI support chatbot',
      phone: '+1 415 555 0199',
      email: 'maya@example.com',
    }),
    { valid: true, errors: {} }
  );

  const invalid = validateStartProject({
    name: '',
    lookingFor: '',
    phone: '12',
    email: 'bad',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.lookingFor);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.email);
});

test('contact channels include Email, Instagram, and LinkedIn', () => {
  const ids = CONTACT_CHANNELS.map((c) => c.id);
  assert.deepEqual(ids, ['email', 'instagram', 'linkedin']);
  assert.ok(FOOTER_SOCIALS.length >= 4);
});

test('length caps reject over-long form fields', () => {
  const longName = 'a'.repeat(LIMITS.name + 1);
  const book = validateBookCall({
    name: longName,
    phone: '+91 98765 43210',
    notes: 'x'.repeat(LIMITS.notes + 1),
  });
  assert.equal(book.valid, false);
  assert.ok(book.errors.name);
  assert.ok(book.errors.notes);

  const project = validateStartProject({
    name: 'Maya',
    lookingFor: 'x'.repeat(LIMITS.lookingFor + 1),
    phone: '+1 415 555 0199',
    email: 'maya@example.com',
  });
  assert.equal(project.valid, false);
  assert.ok(project.errors.lookingFor);
});

test('validateChatMessages caps history length and per-message length', () => {
  assert.equal(validateChatMessages([]).valid, false);
  assert.equal(validateChatMessages('nope').valid, false);
  assert.equal(validateChatMessages([{ role: 'user', text: '' }]).valid, false);
  assert.equal(
    validateChatMessages([{ role: 'user', text: 'x'.repeat(LIMITS.chatMessage + 1) }]).valid,
    false
  );

  const many = Array.from({ length: LIMITS.chatHistory + 5 }, (_, i) => ({
    role: 'user',
    text: `msg ${i}`,
  }));
  const trimmed = validateChatMessages(many);
  assert.equal(trimmed.valid, true);
  assert.equal(trimmed.messages.length, LIMITS.chatHistory);
  assert.equal(trimmed.messages[0].text, 'msg 5');
});

test('checkRateLimit allows up to the limit then blocks', () => {
  const key = `test:${Date.now()}`;
  for (let i = 0; i < RATE_LIMITS.forms.limit; i++) {
    assert.equal(checkRateLimit(key, RATE_LIMITS.forms.limit, RATE_LIMITS.forms.windowMs).allowed, true);
  }
  const blocked = checkRateLimit(key, RATE_LIMITS.forms.limit, RATE_LIMITS.forms.windowMs);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test('getClientIp prefers the first x-forwarded-for hop', () => {
  const req = {
    headers: new Headers({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' }),
  };
  assert.equal(getClientIp(req), '1.2.3.4');
  assert.equal(getClientIp({ headers: new Headers() }), 'unknown');
});
