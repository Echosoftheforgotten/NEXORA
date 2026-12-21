'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('same-chat history is included after the first user message', () => {
  assert.match(
    html,
    /const includeConversationHistory = chat\.messages\.length > 1;/
  );
});

test('the shared provider message array carries earlier turns into askAI', () => {
  const historyStart = html.indexOf(
    'const historyCandidates = includeConversationHistory'
  );
  const historyEnd = html.indexOf(
    '// Preserve up to 30,000 characters',
    historyStart
  );

  assert.notEqual(historyStart, -1, 'history candidate construction must exist');
  assert.notEqual(historyEnd, -1, 'history construction must end before the current message');

  const historyCode = html.slice(historyStart, historyEnd);
  assert.match(
    historyCode,
    /const historyCandidates = includeConversationHistory\s*\?\s*recentMessages\.slice\(0,\s*-1\)/
  );
  assert.match(
    historyCode,
    /message\.role === 'user' \|\| message\.role === 'assistant'/
  );
  assert.match(
    historyCode,
    /history\.unshift\(\{\s*role,\s*content\s*\}\)/
  );
  assert.match(historyCode, /historyBudget > 0/);

  const messagesStart = html.indexOf('const messages = [', historyEnd);
  const messagesEnd = html.indexOf('\n];', messagesStart);
  assert.notEqual(messagesStart, -1, 'shared request message array must exist');
  assert.notEqual(messagesEnd, -1, 'shared request message array must close');

  const messagesCode = html.slice(messagesStart, messagesEnd);
  assert.match(messagesCode, /\.\.\.\s*history\s*,/);
  assert.match(messagesCode, /CURRENT USER REQUEST/);

  const dispatchCode = html.slice(messagesEnd, messagesEnd + 1800);
  assert.match(
    dispatchCode,
    /answer\s*=\s*await\s+askAI\(\s*messages\s*,/
  );
});

test('older same-chat summary is injected after the recent-message window', () => {
  assert.match(
    html,
    /chat\.messages\.length > recentMessages\.length && chat\.summary/
  );
  assert.match(html, /memoryContext \+ earlierConversationSummary/);
});
