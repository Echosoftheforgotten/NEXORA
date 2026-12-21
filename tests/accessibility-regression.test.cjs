'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
test('keyboard focus styling is present', () => assert.match(html, /:focus-visible/i));
test('reduced-motion preferences are respected', () => assert.match(html, /prefers-reduced-motion\s*:\s*reduce/i));
test('dynamic status feedback has a live region', () => assert.match(html, /aria-live=["'](?:polite|assertive)["']/i));
test('dialogs expose semantic role and accessible naming', () => {
  assert.match(html, /setAttribute\(['"]role['"],\s*['"]dialog['"]\)/);
  assert.match(html, /setAttribute\(['"]aria-modal['"],\s*['"]true['"]\)/);
  assert.match(html, /setAttribute\(['"]aria-labelledby['"]/);
});
test('interactive controls have labels or accessible names in the source', () => {
  assert.match(html, /<label\b/i);
  assert.match(html, /aria-label=/i);
  assert.match(html, /title=/i);
});
