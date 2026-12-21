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
  assert.match(html, /maxTokens: 240/);
  assert.match(html, /maxTurns: 3/);
  assert.match(html, /selectNexoraConversationHistory\(\s*chat\.messages\.slice\(0, -1\),\s*question/);
});

test('Native places the bounded plan before the bounded latest question', () => {
  const start = html.indexOf('function buildNativeGenerationPrompt');
  const end = html.indexOf('function nativeSampleNextToken', start);
  const nativePrompt = html.slice(start, end);
  const plan = nativePrompt.indexOf('clipNexoraContextText(activeNativePlanExecutionContext, 180, true)');
  const latest = nativePrompt.indexOf("`User: ${clipNexoraContextText(String(question || '').trim(), 440, true)}`");
  assert.ok(plan >= 0, 'Native plan context must be bounded');
  assert.ok(latest > plan, 'the latest user question must follow the plan context');
});
