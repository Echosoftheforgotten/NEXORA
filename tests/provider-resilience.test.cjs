'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function sliceBetween(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(start, -1, 'source start marker must exist');
  assert.notEqual(end, -1, 'source end marker must exist');
  return source.slice(start, end);
}

const geminiRetrySource = sliceBetween(
  html,
  '  function getGeminiErrorText(',
  '  function waitForGeminiRetry('
);
const geminiRetry = new Function(
  geminiRetrySource + '\nreturn { isRetryableGeminiError, getGeminiRetryDelay };'
)();

test('baseline: Gemini retries transient 503 responses only within its bounded retry budget', () => {
  const unavailable = Object.assign(new Error('Service Unavailable'), { status: 503 });
  assert.equal(geminiRetry.isRetryableGeminiError(unavailable, 0), true);
  assert.equal(geminiRetry.isRetryableGeminiError(unavailable, 1), true);
  assert.equal(geminiRetry.isRetryableGeminiError(unavailable, 2), false);
});

test('baseline: Gemini does not retry daily quota exhaustion', () => {
  const quota = Object.assign(new Error('Requests per day quota exceeded'), { status: 429 });
  assert.equal(geminiRetry.isRetryableGeminiError(quota, 0), false);
});

test('baseline: Gemini retry delay remains bounded', () => {
  const unavailable = Object.assign(new Error('Service Unavailable'), { status: 503 });
  for (let attempt = 0; attempt < 3; attempt++) {
    const delay = geminiRetry.getGeminiRetryDelay(unavailable, attempt);
    assert.ok(delay >= 900);
    assert.ok(delay <= 5500);
  }
});


const cooldownSource = sliceBetween(
  html,
  'const NEXORA_PROVIDER_FAILURE_COOLDOWN_MS = Object.freeze({',
  'async function askAI('
);
const cooldownRuntime = new Function(
  cooldownSource + '\nreturn { getNexoraProviderCooldownMs, recordNexoraProviderFailure, clearNexoraProviderFailure, filterNexoraProviderRoutes };'
)();

test('Auto mode cools down transient providers while manual provider selection remains available', () => {
  const now = 100000;
  const duration = cooldownRuntime.recordNexoraProviderFailure(
    'openrouter',
    Object.assign(new Error('HTTP 503 Service Unavailable'), { status: 503 }),
    now
  );
  assert.equal(duration, 15000);
  assert.equal(cooldownRuntime.getNexoraProviderCooldownMs('openrouter', now), 15000);

  const routes = [
    { provider: 'openrouter' },
    { provider: 'gemini' },
    { provider: 'aihorde' }
  ];
  assert.deepEqual(
    cooldownRuntime.filterNexoraProviderRoutes(routes, 'auto', now).map(route => route.provider),
    ['gemini', 'aihorde']
  );
  assert.deepEqual(
    cooldownRuntime.filterNexoraProviderRoutes(routes, 'openrouter', now).map(route => route.provider),
    ['openrouter', 'gemini', 'aihorde']
  );

  cooldownRuntime.clearNexoraProviderFailure('openrouter');
  assert.equal(cooldownRuntime.getNexoraProviderCooldownMs('openrouter', now), 0);
});

test('AI Horde network/CORS failures receive a short cooldown and expire automatically', () => {
  const now = 200000;
  const duration = cooldownRuntime.recordNexoraProviderFailure(
    'aihorde',
    new TypeError('Failed to fetch'),
    now
  );
  assert.equal(duration, 15000);
  assert.equal(cooldownRuntime.getNexoraProviderCooldownMs('aihorde', now + 14999), 1);
  assert.equal(cooldownRuntime.getNexoraProviderCooldownMs('aihorde', now + 15000), 0);
});

test('Gemini daily quota exhaustion is cooled down without repeated requests', () => {
  const now = 300000;
  const duration = cooldownRuntime.recordNexoraProviderFailure(
    'gemini',
    Object.assign(new Error('Requests per day quota exceeded'), { status: 429 }),
    now
  );
  assert.equal(duration, 30 * 60 * 1000);
  assert.equal(
    cooldownRuntime.getNexoraProviderCooldownMs('gemini', now + 1000),
    30 * 60 * 1000 - 1000
  );
});

test('non-transient provider errors and aborted requests do not create a cooldown', () => {
  const now = 400000;
  assert.equal(cooldownRuntime.recordNexoraProviderFailure(
    'aihorde',
    Object.assign(new Error('Invalid request'), { status: 400 }),
    now
  ), 0);
  assert.equal(cooldownRuntime.recordNexoraProviderFailure(
    'gemini',
    Object.assign(new Error('Request stopped'), { name: 'AbortError' }),
    now
  ), 0);
  assert.equal(cooldownRuntime.getNexoraProviderCooldownMs('aihorde', now), 0);
});

test('AI Horde model discovery caches transient failure without adding a proxy', () => {
  const discovery = sliceBetween(
    html,
    "const discoveryCooldownMs = getNexoraProviderCooldownMs('aihorde');",
    'const preferredOnlineModels = selectPreferredOnlineHordeModels(modelData, selectionMode, latestHordeTask);'
  );
  assert.match(discovery, /recordNexoraProviderFailure\('aihorde', error\)/);
  assert.match(discovery, /nexoraCooldownRecorded/);
  assert.match(discovery, /https:\/\/oai\.aihorde\.net\/v1\/models/);
  assert.doesNotMatch(discovery, /proxy\.cors\.dev|corsproxy/i);
});

test('stream chunks update the existing preview instead of rebuilding the whole transcript', () => {
  const preview = sliceBetween(
    html,
    '  let streamPreviewFrame = 0;',
    '  function makeResearchContext('
  );
  assert.match(preview, /conversation\.querySelector\('\[data-nx-working="true"\]'\)/);
  assert.match(preview, /preview\.textContent = working\.preview/);
  assert.match(preview, /preview\.remove\(\)/);
  assert.equal((preview.match(/renderConversation\(\)/g) || []).length, 1);
});

test('conversation rendering uses one fragment commit and stable original message indexes', () => {
  const render = sliceBetween(
    html,
    '  let conversationScrollFrame = 0;',
    '  async function copyNexoraText('
  );
  assert.match(render, /document\.createDocumentFragment\(\)/);
  assert.match(render, /conversation\.replaceChildren\(renderFragment\)/);
  assert.match(render, /chat\.messages\.map\(\(message, index\) => \(\{ message, index \}\)\)/);
  assert.match(render, /renderIndex === messages\.length - 1/);
  assert.doesNotMatch(render, /chat\.messages\.indexOf\(message\)/);
});

test('sendMessage locks duplicate submissions before its first asynchronous wait', () => {
  const send = sliceBetween(
    html,
    'async function sendMessage() {',
    '// Replace the preview-only click handler'
  );
  assert.ok(send.indexOf('if (busy) return;') >= 0);
  assert.ok(send.indexOf('if (busy) return;') < send.indexOf('await STORAGE_READY'));
});


test('a manual AI Horde selection can retry even while Auto mode has it cooling down', () => {
  const discovery = sliceBetween(
    html,
    "const discoveryCooldownMs = getNexoraProviderCooldownMs('aihorde');",
    'let modelData;'
  );
  assert.match(discovery, /const manualHordeSelection = currentProvider\(\) === 'aihorde'/);
  assert.match(discovery, /discoveryCooldownMs > 0 && !manualHordeSelection/);
});

test('AI Horde empty online-model catalogues are classified as transient worker failures', () => {
  const noWorkers = sliceBetween(
    html,
    'if (!preferredOnlineModels.length) {',
    'askOpenAICompatible.hordeModelCards = preferredOnlineModels;'
  );
  assert.match(noWorkers, /noWorkersError\.status = 503/);
  assert.match(noWorkers, /noWorkersError\.code = 'NoEligibleWorker'/);
});

test('legacy sidebar chat rendering builds a fragment and avoids transcript HTML reparsing', () => {
  const legacyRenderer = sliceBetween(
    html,
    'let legacyRenderScrollFrame = 0;',
    'function sendMessage() {'
  );
  assert.match(legacyRenderer, /document\.createDocumentFragment\(\)/);
  assert.match(legacyRenderer, /conversationNode\.replaceChildren\(fragment\)/);
  assert.match(legacyRenderer, /answer\.textContent = String\(message\.text \|\| ''\)/);
  assert.doesNotMatch(legacyRenderer, /conversationNode\.innerHTML\s*=/);
  assert.match(legacyRenderer, /if \(!legacyRenderScrollFrame\)/);
});

test('Gemini retry quota matching recognises the RPD shorthand', () => {
  const quota = Object.assign(new Error('RPD quota reached'), { status: 429 });
  assert.equal(geminiRetry.isRetryableGeminiError(quota, 0), false);
});


const contextSelectionSource = sliceBetween(
  html,
  '  function getNexoraContextTerms(text) {',
  '  function isNexoraPlanProposal(text) {'
);
const contextSelection = new Function(
  contextSelectionSource + '\nreturn { getNexoraContextTerms, getNexoraContextRelevanceScore, isNexoraContextualFollowUp, selectNexoraConversationHistory };'
)();

const blockedLookupSource = sliceBetween(
  html,
  '  function blockedLookupIntent(text) {',
  '  function cleanNewsQuery(text) {'
);
const blockedLookup = new Function(
  blockedLookupSource + '\nreturn blockedLookupIntent;'
)();

const shortPromptGuardSource = sliceBetween(
  html,
  'function isMinimalAmbiguousPrompt(text) {',
  'function getNexoraNetworkFailureMessage('
);
const shortPromptGuard = new Function(
  shortPromptGuardSource + '\nreturn { isMinimalAmbiguousPrompt, isOffTopicSafetyRefusal, correctOffTopicSafetyRefusal };'
)();

const networkErrorSource = sliceBetween(
  html,
  'function getNexoraNetworkFailureMessage(',
  'async function askProvider('
);
const makeFriendlyProviderError = new Function(
  'location',
  networkErrorSource + '\nreturn friendlyProviderError;'
);

test('a one-word fragment such as HE does not inherit unrelated same-chat history', () => {
  const previous = [
    { role: 'user', text: 'Explain the history of ancient architecture.' },
    { role: 'assistant', text: 'Here is a brief overview of ancient architecture.' }
  ];
  assert.deepEqual(contextSelection.getNexoraContextTerms('HE'), []);
  assert.equal(contextSelection.isNexoraContextualFollowUp('HE'), false);
  assert.deepEqual(
    contextSelection.selectNexoraConversationHistory(previous, 'HE', { followUp: false }),
    []
  );
  assert.equal(blockedLookup('HE'), false);
});

test('ambiguous short prompts are eligible for false-refusal correction, not unsafe-action prompts', () => {
  assert.equal(shortPromptGuard.isMinimalAmbiguousPrompt('HE'), true);
  assert.equal(shortPromptGuard.isMinimalAmbiguousPrompt('Hi'), true);
  assert.equal(shortPromptGuard.isMinimalAmbiguousPrompt('How to'), false);
  assert.equal(shortPromptGuard.isMinimalAmbiguousPrompt('buy controlled substance'), false);
});

test('an unrelated drug-safety refusal to HE is replaced with a neutral clarification', () => {
  const refusal = 'I am sorry, but I do not feel comfortable providing advice involving illegal drugs. Please seek an addiction specialist.';
  assert.equal(shortPromptGuard.isOffTopicSafetyRefusal('HE', refusal), true);
  assert.equal(
    shortPromptGuard.correctOffTopicSafetyRefusal('HE', refusal),
    'I’m not sure what you mean yet. Could you clarify?'
  );
});

test('normal answers and refusals to explicit restricted-topic requests are not rewritten', () => {
  const normal = 'HE can be used as a chemical symbol in the right context.';
  assert.equal(shortPromptGuard.correctOffTopicSafetyRefusal('HE', normal), normal);
  const validRefusal = 'I cannot help with obtaining controlled substances.';
  assert.equal(shortPromptGuard.correctOffTopicSafetyRefusal('how to obtain drugs', validRefusal), validRefusal);
});

test('system prompt explicitly isolates safety decisions to the current request', () => {
  assert.match(
    html,
    /SAFETY RELEVANCE: Apply safety boundaries to the latest request[\s\S]{0,420}Ask a brief clarification when intent is unclear/
  );
  const send = sliceBetween(html, 'async function sendMessage() {', '// Replace the preview-only click handler');
  assert.match(send, /correctOffTopicSafetyRefusal\(typedText, answer\)/);
  assert.match(send, /currentProvider\(\) !== NEXORA_NATIVE_MODE/);
});

test('network errors explain the browser limitation and give origin-specific next steps', () => {
  const fileFriendly = makeFriendlyProviderError({ protocol: 'file:' });
  const hostedFriendly = makeFriendlyProviderError({ protocol: 'https:' });
  const fileMessage = fileFriendly(new TypeError('Failed to fetch'));
  const hostedMessage = hostedFriendly(new TypeError('Failed to fetch'));

  assert.match(fileMessage, /browser exposed only a network-level fetch error/i);
  assert.match(fileMessage, /file:\/\//i);
  assert.match(fileMessage, /http:\/\/localhost/i);
  assert.match(hostedMessage, /already served over HTTPS/i);
  assert.match(hostedMessage, /DevTools → Network/i);
  assert.doesNotMatch(hostedMessage, /switching to localhost is likely/i);
  assert.doesNotMatch(fileMessage + hostedMessage, /Puter/i);
});

test('a visible upstream HTTP status is not mislabeled as an unreadable CORS response', () => {
  const friendly = makeFriendlyProviderError({ protocol: 'https:' });
  const message = friendly(Object.assign(new Error('HTTP 503 Service Unavailable'), { status: 503 }));
  assert.match(message, /AI connection failed: HTTP 503/);
  assert.doesNotMatch(message, /network-level fetch error/i);
});
