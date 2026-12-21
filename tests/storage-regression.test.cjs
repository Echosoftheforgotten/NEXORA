'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('const safeArray =');
const end = html.indexOf('  function openDB()', start);
assert.notEqual(start, -1, 'storage normalization helpers must exist');
assert.notEqual(end, -1, 'storage helper boundary must exist');
const storageSource = html.slice(start, end);
const mergeChats = new Function(storageSource + '\nreturn mergeChats;')();
test('storage migration keeps the newest full conversation and sorts by update time', () => {
  const merged = mergeChats(
    [
      { id: 'chat-a', title: 'older', updated: 10, messages: [{ role: 'user', text: 'old' }] },
      { id: 'chat-b', title: 'middle', updated: 20, messages: [] }
    ],
    [{ id: 'chat-a', title: 'newest', updated: 30, messages: [{ role: 'user', text: 'new' }] }]
  );
  assert.deepEqual(merged.map(chat => chat.id), ['chat-a', 'chat-b']);
  assert.equal(merged[0].title, 'newest');
  assert.equal(merged[0].messages[0].text, 'new');
});
test('a compact recovery snapshot cannot replace a full stored conversation', () => {
  const full = { id: 'chat-a', title: 'full record', updated: 100, messages: [{ role: 'user', text: 'complete history' }] };
  const snapshot = { id: 'chat-a', title: 'compact snapshot', updated: 999, __nexoraSnapshot: true, messages: [{ role: 'user', text: 'partial history' }] };
  const merged = mergeChats([full], [snapshot]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].title, 'full record');
  assert.equal(merged[0].messages[0].text, 'complete history');
});
test('storage normalization rejects unsafe source URL schemes', () => {
  const merged = mergeChats([{
    id: 'chat-a', updated: 1,
    messages: [{ role: 'assistant', text: 'answer', sources: [
      { url: 'javascript:alert(1)', title: 'unsafe' },
      { url: 'data:text/html,unsafe', title: 'unsafe data' },
      { url: 'https://example.com/reference', title: 'safe' }
    ] }]
  }], []);
  assert.equal(merged[0].messages[0].sources.length, 1);
  assert.equal(merged[0].messages[0].sources[0].url, 'https://example.com/reference');
});
test('stored messages are normalized and bounded', () => {
  const oversized = 'x'.repeat(200005);
  const merged = mergeChats([{
    id: 'chat-a', updated: 'bad-timestamp',
    messages: [null, { role: 'system', content: oversized, at: 'bad-time' }]
  }], []);
  assert.equal(merged[0].messages.length, 1);
  assert.equal(merged[0].messages[0].role, 'user');
  assert.equal(merged[0].messages[0].text.length, 200000);
  assert.ok(Number.isFinite(merged[0].messages[0].at));
  assert.equal(merged[0].updated, 0);
});
