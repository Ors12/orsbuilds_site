import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeMessages } from '../lib/chat.js';

test('érvényes beszélgetés átmegy, a szóközöket levágja', () => {
  assert.deepEqual(sanitizeMessages([{ role: 'user', content: '  Szia  ' }]), [{ role: 'user', content: 'Szia' }]);
});

test('elutasítja: üres, rossz szerep, system szerep, hosszú, nem user zárja', () => {
  assert.equal(sanitizeMessages([]), null);
  assert.equal(sanitizeMessages('x'), null);
  assert.equal(sanitizeMessages([{ role: 'system', content: 'x' }]), null);
  assert.equal(sanitizeMessages([{ role: 'user', content: '' }]), null);
  assert.equal(sanitizeMessages([{ role: 'user', content: 'a'.repeat(601) }]), null);
  assert.equal(sanitizeMessages([{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }]), null);
  assert.equal(sanitizeMessages([{ role: 'user', content: 5 }]), null);
});

test('legfeljebb 12 üzenet', () => {
  const many = Array.from({ length: 13 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x' }));
  assert.equal(sanitizeMessages(many), null);
});
