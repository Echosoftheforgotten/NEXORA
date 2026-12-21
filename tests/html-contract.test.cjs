'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
test('the document contains its essential browser metadata', () => {
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<meta[^>]+charset=/i);
  assert.match(html, /<meta[^>]+name=["']viewport["']/i);
  assert.match(html, /<title\b[^>]*>[\s\S]*?<\/title>/i);
  assert.match(html, /<body\b/i);
  assert.match(html, /<main\b/i);
});
test('literal IDs are unique across the page source', () => {
  const counts = new Map();
  for (const match of html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)) {
    const id = match[1];
    counts.set(id, (counts.get(id) || 0) + 1);
  }
  const duplicates = [...counts].filter(([, count]) => count > 1);
  assert.deepEqual(duplicates, [], 'duplicate literal ID attributes: ' + JSON.stringify(duplicates));
});
test('the page does not use javascript URLs in href or src attributes', () => {
  assert.doesNotMatch(html, /(?:href|src)\s*=\s*["']\s*javascript:/i);
});
