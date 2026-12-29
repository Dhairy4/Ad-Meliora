import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidEmail,
  isValidPhone,
  validateBookCall,
  validateStartProject,
} from '../src/lib/validation.js';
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

test('contact channels include Email, Instagram, LinkedIn, and WhatsApp', () => {
  const ids = CONTACT_CHANNELS.map((c) => c.id);
  assert.deepEqual(ids, ['email', 'instagram', 'linkedin', 'whatsapp']);
  assert.ok(FOOTER_SOCIALS.length >= 4);
});
