'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('function getNexoraContextTerms');
const end = html.indexOf('function isNexoraPlanProposal', start);
assert.notEqual(start, -1, 'conversation context helpers must exist');
assert.notEqual(end, -1, 'conversation context helper boundary must exist');

const helpers = new Function(
  html.slice(start, end) +
  '\nreturn { getNexoraContextTerms, getNexoraContextRelevanceScore, isNexoraContextualFollowUp, estimateNexoraContextTokens, selectNexoraConversationHistory };'
)();

function exchange(user, assistant) {
  return [{ role: 'user', text: user }, { role: 'assistant', text: assistant }];
}

function selectedText(messages) {
  return messages.map(message => message.content).join('\n');
}

test('a new topic does not inherit an unrelated previous answer', () => {
  const past = exchange(
    'Explain Newton laws of motion and inertia.',
    'Newton’s laws describe the relationship between forces and motion.'
  );
  const selected = helpers.selectNexoraConversationHistory(past, 'What is the penumbra in optics?');
  assert.deepEqual(selected, []);
});

test('a short contextual follow-up retains the immediately preceding exchange', () => {
  const past = exchange(
    'Why does a shadow have a dark and partly shaded region?',
    'The dark region is the umbra; the partly shaded region is the penumbra.'
  );
  assert.equal(helpers.isNexoraContextualFollowUp('Why did that happen?'), true);
  const selected = helpers.selectNexoraConversationHistory(past, 'Why did that happen?');
  assert.deepEqual(selected.map(message => message.role), ['user', 'assistant']);
  assert.match(selectedText(selected), /umbra/);
});

test('an older relevant exchange can outrank a newer unrelated exchange', () => {
  const past = [
    ...exchange('Explain Newton first law, inertia and balanced forces.', 'Newton’s first law describes inertia.'),
    ...exchange('What is photosynthesis and chlorophyll?', 'Photosynthesis converts light energy into chemical energy.')
  ];
  const selected = helpers.selectNexoraConversationHistory(past, 'Explain Newton law and inertia again.');
  assert.match(selectedText(selected), /Newton first law/);
  assert.doesNotMatch(selectedText(selected), /photosynthesis/);
});

test('relevant exchanges remain in chronological order after ranking', () => {
  const past = [
    ...exchange('Explain JavaScript promises and async functions.', 'Promises represent eventual completion of async work.'),
    ...exchange('Explain JavaScript event loop and microtasks.', 'The event loop schedules tasks and microtasks.')
  ];
  const selected = helpers.selectNexoraConversationHistory(
    past,
    'Compare JavaScript promises, async functions and the event loop.'
  );
  const content = selectedText(selected);
  assert.ok(content.indexOf('promises and async') < content.indexOf('event loop and microtasks'));
});

test('same-chat context stays inside its configured estimated-token budget', () => {
  const past = [];
  for (let i = 0; i < 12; i++) {
    past.push(...exchange(
      'Explain JavaScript arrays promises async event loop functions objects and browser APIs. Topic ' + i,
      'Detailed JavaScript explanation. ' + 'context '.repeat(1500)
    ));
  }
  const selected = helpers.selectNexoraConversationHistory(
    past,
    'Explain JavaScript arrays promises async event loop functions objects and browser APIs.',
    { maxTokens: 700, maxTurns: 12 }
  );
  const estimated = selected.reduce(
    (sum, message) => sum + helpers.estimateNexoraContextTokens(message.content),
    0
  );
  assert.ok(estimated <= 700, 'history estimate exceeded the configured budget');
  assert.ok(selected.length > 0);
});

test('topic detection does not turn a complete unrelated question into a follow-up', () => {
  assert.equal(helpers.isNexoraContextualFollowUp('How does photosynthesis work?'), false);
  assert.equal(helpers.isNexoraContextualFollowUp('What time is it?'), false);
  assert.equal(helpers.isNexoraContextualFollowUp('Can you explain that?'), true);
});

test('code context estimates punctuation-heavy text conservatively', () => {
  const prose = 'A sentence with a few ordinary words.';
  const code = 'const result = items.map(item => ({ id: item.id, value: item.value }));';
  assert.ok(helpers.estimateNexoraContextTokens(code) >= helpers.estimateNexoraContextTokens(prose));
});
