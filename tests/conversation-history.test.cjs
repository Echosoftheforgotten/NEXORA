'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('same-chat history is included after the first user message', () => {
  assert.match(
    html,
    /const includeConversationHistory = chat\\.messages\\.length > 1;/
  );
});

test('the shared provider message array contains earlier history', () => {
  assert.match(html, /\\.\\.\\.history/);
  assert.match(
    html,
    /const contents = messages\\.filter\\(m => m\\.role !== 'system'\\)\\.map\\(m => \\(\\{/
  );
  assert.match(html, /role: m\\.role === 'assistant' \\? 'model' : 'user'/);
});

test('older same-chat summary is injected after the recent-message window', () => {
  assert.match(
    html,
    /chat\\.messages\\.length > recentMessages\\.length && chat\\.summary/
  );
  assert.match(html, /memoryContext \\+ earlierConversationSummary/);
});
