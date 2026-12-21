'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('same-chat context uses relevance selection rather than blindly replaying recent turns', () => {
  assert.match(html, /const includeConversationHistory = chat\.messages\.length > 1;/);
  assert.match(html, /selectNexoraConversationHistory\(/);
  assert.match(html, /chat\.messages\.slice\(0, -1\)/);
  assert.match(html, /maxTokens: preserveCodeContext \? 10000 : 8000/);
});

test('the latest request remains the final user message after selected history', () => {
  assert.match(
    html,
    /const messages = \[\s*\{ role: 'system', content: system \},\s*\.\.\.history,\s*\{\s*role: 'user',\s*content: `CURRENT USER REQUEST/
  );
  assert.match(html, /CURRENT REQUEST: Fulfil the latest user message in full/);
  assert.match(html, /TOPIC ISOLATION:/);
});

test('older same-chat summaries are included only when relevant or explicitly requested', () => {
  assert.match(html, /const summaryIsRelevant = preserveConversationHistory/);
  assert.match(html, /getNexoraContextRelevanceScore\(typedText, chat\.summary\) > 0/);
  assert.match(html, /summaryIsRelevant/);
});

test('Native uses the same relevance selector with a smaller local context budget', () => {
  assert.match(html, /maxTokens: 360/);
  assert.match(html, /maxTurns: 3/);
  assert.match(html, /selectNexoraConversationHistory\(\s*chat\.messages\.slice\(0, -1\),\s*question/);
});
