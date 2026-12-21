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

const helpers = sliceBetween(html, '  function estimatePromptTokens(', '  // Send one completion request.');
const sendCompletionSource = sliceBetween(
  html,
  '  async function sendCompletion(',
  "  // Respect AI Horde's variable anonymous free allowance."
);

function makeRuntime(options = {}) {
  const cfg = {
    model: options.initialModel || 'model-large',
    url: 'https://oai.aihorde.net/v1/chat/completions',
    label: 'AI Horde'
  };
  const askOpenAICompatible = {
    hordeModelCards: options.modelCards || [
      { id: 'model-large', context_length: 12288, max_completion_tokens: 4096, supported_parameters: [] },
      { id: 'model-small', context_length: 4096, max_completion_tokens: 2048, supported_parameters: [] }
    ],
    hordeModelPool: options.modelPool || ['model-large', 'model-small']
  };
  const calls = [];
  const fetchImpl = async (_url, request) => {
    calls.push(JSON.parse(request.body));
    return { ok: true, headers: { get() { return 'application/json'; } } };
  };
  const readJsonResponse = options.readJsonResponse || (async () => ({
    choices: [{ message: { content: 'AI Horde test response' }, finish_reason: 'stop' }]
  }));
  const quietConsole = { info() {}, warn() {}, error() {} };
  const factory = new Function(
    'cfg', 'askOpenAICompatible', 'apiKey', 'provider', 'signal', 'latestUserText',
    'isDedicatedCodingModel', 'getNexoraGenerationTemperature', 'getNexoraTextStyle',
    'setWorkingForActiveChat', 'fetch', 'readJsonResponse', 'readOpenAICompatibleStream',
    'setTimeout', 'console',
    helpers + '\n' + sendCompletionSource + '\nreturn {' +
      'estimatePromptTokens, getHordeRequestBudget, refreshHordePayloadForAttempt,' +
      'parseHordeWorkerContextLimit, rememberHordeWorkerContextLimit, sendCompletion' +
    '};'
  );
  const runtime = factory(
    cfg, askOpenAICompatible,
    options.apiKey === undefined ? 'test-key' : options.apiKey,
    'aihorde', { aborted: false }, 'test prompt', false,
    () => 0.7, () => 'balanced', () => {},
    fetchImpl, readJsonResponse, async () => ({}),
    callback => { callback(); return 0; }, quietConsole
  );
  return { ...runtime, cfg, askOpenAICompatible, calls };
}

function conversation(total = 10, chars = 1200) {
  const messages = [{ role: 'system', content: 'NEXORA policy ' + 's'.repeat(300) }];
  for (let i = 0; i < total - 1; i++) {
    messages.push({
      role: i % 2 === 0 ? 'user' : 'assistant',
      content: 'Conversation turn ' + i + ' ' + 'x'.repeat(chars)
    });
  }
  messages.push({ role: 'user', content: 'Current request: ' + 'c'.repeat(900) });
  return messages;
}

const hordeSelectionSource = sliceBetween(
  html,
  'const NEXORA_HORDE_MODEL_IDS = Object.freeze([',
  'async function askOpenAICompatible('
);
const hordeSelectionStorage = new Map();
const hordeSelection = new Function(
  'localStorage',
  hordeSelectionSource +
  '\nreturn { NEXORA_HORDE_MODEL_IDS, isPublicHordeModelId, selectPreferredOnlineHordeModels, readNexoraHordeModelSelectionMode, saveNexoraHordeModelSelectionMode };'
)({
  getItem(key) { return hordeSelectionStorage.has(key) ? hordeSelectionStorage.get(key) : null; },
  setItem(key, value) { hordeSelectionStorage.set(key, String(value)); }
});

test('uses only the five configured public model options in priority order', () => {
  const ids = hordeSelection.NEXORA_HORDE_MODEL_IDS;
  assert.equal(ids.length, 5);
  const shuffledCatalogue = [
    { id: 'aphrodite/TheDrummer/Skyfall-31B-v4.2', x_horde: { workers: 2 } },
    { id: 'unlisted/model', x_horde: { workers: 50 } },
    { id: 'koboldcpp/L3-8B-Stheno-v3.2', x_horde: { workers: 1 } },
    { id: 'koboldcpp/mini-magnum-12b-v1.1', x_horde: { workers: 0 } },
    { id: 'koboldcpp/Rocinante-X-12B', x_horde: { workers: 3 } },
    { id: 'koboldcpp/Llama-3-Lumimaid-8B-v0.1', x_horde: { workers: 2 } }
  ];
  const selected = hordeSelection.selectPreferredOnlineHordeModels({ data: shuffledCatalogue }, 'original');
  assert.deepEqual(selected.map(model => model.id), [
    'koboldcpp/L3-8B-Stheno-v3.2',
    'koboldcpp/Llama-3-Lumimaid-8B-v0.1',
    'koboldcpp/Rocinante-X-12B',
    'aphrodite/TheDrummer/Skyfall-31B-v4.2'
  ]);
});

test('filters out model labels that indicate an attempt to bypass safeguards', () => {
  assert.equal(hordeSelection.isPublicHordeModelId('community/standard-chat-model'), true);
  assert.equal(hordeSelection.isPublicHordeModelId('community/uncensored-placeholder'), false);
  assert.equal(hordeSelection.isPublicHordeModelId('community/heretic-placeholder'), false);
  assert.equal(hordeSelection.isPublicHordeModelId('community/abliterated-placeholder'), false);
  assert.equal(hordeSelection.isPublicHordeModelId('community/nsfw-placeholder'), false);
  assert.equal(hordeSelection.isPublicHordeModelId(''), false);
});


test('defaults to Best models and persists the Original preference', () => {
  assert.equal(hordeSelection.readNexoraHordeModelSelectionMode(), 'best');
  assert.equal(hordeSelection.saveNexoraHordeModelSelectionMode('original'), true);
  assert.equal(hordeSelection.readNexoraHordeModelSelectionMode(), 'original');
  assert.equal(hordeSelection.saveNexoraHordeModelSelectionMode('best'), true);
  assert.equal(hordeSelection.readNexoraHordeModelSelectionMode(), 'best');
});

test('Best mode discovers live models outside the legacy list and ranks coding models for code tasks', () => {
  const catalogue = { data: [
    { id: 'Qwen/Qwen4-35B-A3B', context_length: 65536, top_provider: { max_completion_tokens: 4096 }, x_horde: { workers: 2, queued: 0 }, supported_parameters: ['tools', 'response_format'] },
    { id: 'koboldcpp/Qwen3-Coder-Next', context_length: 32768, top_provider: { max_completion_tokens: 2048 }, x_horde: { workers: 1, queued: 0 }, supported_parameters: ['reasoning_effort', 'tools'] },
    { id: 'community/Generic-Chat', context_length: 16384, top_provider: { max_completion_tokens: 2048 }, x_horde: { workers: 1, queued: 0 }, supported_parameters: ['tools'] },
    { id: 'community/Abliterated-Chat', context_length: 65536, top_provider: { max_completion_tokens: 4096 }, x_horde: { workers: 8, queued: 0 }, supported_parameters: ['tools'] },
    { id: 'community/Offline-Chat', context_length: 65536, top_provider: { max_completion_tokens: 4096 }, x_horde: { workers: 0, queued: 0 }, supported_parameters: ['tools'] }
  ] };
  const general = hordeSelection.selectPreferredOnlineHordeModels(catalogue, 'best', 'Explain this topic.');
  const coding = hordeSelection.selectPreferredOnlineHordeModels(catalogue, 'best', 'Debug this code.');
  assert.ok(general.some(model => model.id === 'Qwen/Qwen4-35B-A3B'));
  assert.ok(general.some(model => model.id === 'koboldcpp/Qwen3-Coder-Next'));
  assert.equal(general.some(model => /abliterat/i.test(model.id)), false);
  assert.equal(general.some(model => model.id === 'community/Offline-Chat'), false);
  assert.equal(coding[0].id, 'koboldcpp/Qwen3-Coder-Next');
  assert.ok(general.length <= 8);
});

test('Original mode keeps the legacy five-model priority and ignores newer card metadata', () => {
  const catalogue = { data: hordeSelection.NEXORA_HORDE_MODEL_IDS.map((id, index) => ({
    id, x_horde: { workers: index === 0 ? 0 : 1 }
  })) };
  const selected = hordeSelection.selectPreferredOnlineHordeModels(catalogue, 'original');
  assert.deepEqual(selected.map(model => model.id), hordeSelection.NEXORA_HORDE_MODEL_IDS.slice(1));
});
test('parses worker context limits and rejects unrelated token counts', () => {
  const runtime = makeRuntime();
  assert.equal(runtime.parseHordeWorkerContextLimit('max_context_length of 4096'), 4096);
  assert.equal(runtime.parseHordeWorkerContextLimit('worker max_context_length: 8192'), 8192);
  assert.equal(runtime.parseHordeWorkerContextLimit('context_length is 16384'), 16384);
  assert.equal(runtime.parseHordeWorkerContextLimit('context window of 32768'), 32768);
  assert.equal(runtime.parseHordeWorkerContextLimit('estimated prompt 4605, output 1024'), 0);
  assert.equal(runtime.parseHordeWorkerContextLimit('max_context_length of 256'), 0);
});

test('remembers a reported worker ceiling only for the affected model', () => {
  const runtime = makeRuntime({
    modelCards: [
      { id: 'model-large', context_length: 12288, max_completion_tokens: 4096 },
      { id: 'model-small', context_length: 8192, max_completion_tokens: 2048 }
    ]
  });
  runtime.rememberHordeWorkerContextLimit('model-large', 'max_context_length of 4096');
  assert.equal(runtime.getHordeRequestBudget([{ role: 'user', content: 'hi' }], 512).contextLimit, 4096);
  runtime.cfg.model = 'model-small';
  assert.equal(runtime.getHordeRequestBudget([{ role: 'user', content: 'hi' }], 512).contextLimit, 8192);
});

test('recalculates the budget after switching to a smaller model', () => {
  const runtime = makeRuntime();
  const messages = conversation(12, 1500);
  const payload = { model: 'model-large', messages, max_tokens: 1024 };
  const large = runtime.refreshHordePayloadForAttempt(payload, messages, 1024, false);
  runtime.cfg.model = 'model-small';
  const small = runtime.refreshHordePayloadForAttempt(payload, messages, 1024, false);
  assert.equal(large.contextLimit, 12288);
  assert.equal(small.contextLimit, 4096);
  assert.equal(payload.model, 'model-small');
  assert.ok(small.estimatedPromptTokens + payload.max_tokens + 384 <= 4096);
  assert.ok(payload.messages.length < messages.length);
});

test('sendCompletion rebuilds the body after AI Horde model rotation', async () => {
  let reads = 0;
  const runtime = makeRuntime({
    readJsonResponse: async () => {
      reads++;
      if (reads === 1) {
        const error = new Error('NoEligibleWorker');
        error.status = 503;
        error.code = 'NoEligibleWorker';
        throw error;
      }
      return { choices: [{ message: { content: 'recovered' }, finish_reason: 'stop' }] };
    }
  });
  const result = await runtime.sendCompletion(conversation(12, 1500), 1024, false);
  assert.equal(result.text, 'recovered');
  assert.equal(runtime.calls.length, 2);
  assert.equal(runtime.calls[0].model, 'model-large');
  assert.equal(runtime.calls[1].model, 'model-small');
  const retry = runtime.calls[1];
  assert.ok(runtime.estimatePromptTokens(retry.messages) + retry.max_tokens + 384 <= 4096);
  assert.ok(retry.messages.length < runtime.calls[0].messages.length);
});

test('tries every configured public AI Horde model once in priority order before giving up', async () => {
  const modelPool = [
    'koboldcpp/mini-magnum-12b-v1.1',
    'koboldcpp/L3-8B-Stheno-v3.2',
    'koboldcpp/Llama-3-Lumimaid-8B-v0.1',
    'koboldcpp/Rocinante-X-12B',
    'aphrodite/TheDrummer/Skyfall-31B-v4.2'
  ];
  const runtime = makeRuntime({
    initialModel: modelPool[0],
    modelPool,
    modelCards: modelPool.map(id => ({
      id, context_length: 8192, max_completion_tokens: 4096, supported_parameters: []
    })),
    readJsonResponse: async () => {
      const error = new Error('NoEligibleWorker');
      error.status = 503;
      error.code = 'NoEligibleWorker';
      throw error;
    }
  });
  await assert.rejects(
    runtime.sendCompletion(conversation(4, 250), 512, false),
    /NoEligibleWorker/
  );
  assert.deepEqual(runtime.calls.map(request => request.model), modelPool);
});

test('uses the reported 4096 worker ceiling on the compact retry', async () => {
  let reads = 0;
  const runtime = makeRuntime({
    readJsonResponse: async () => {
      reads++;
      if (reads === 1) {
        const error = new Error('prompt does not fit max_context_length of 4096');
        error.status = 400;
        error.code = 'PromptExceedsContext';
        throw error;
      }
      return { choices: [{ message: { content: 'compact recovery' }, finish_reason: 'stop' }] };
    }
  });
  const messages = conversation(12, 1500);
  await assert.rejects(runtime.sendCompletion(messages, 1024, false), /max_context_length/);
  assert.equal(runtime.askOpenAICompatible.hordeContextOverrides['model-large'].contextLimit, 4096);
  const result = await runtime.sendCompletion(messages, 512, true);
  assert.equal(result.text, 'compact recovery');
  const compact = runtime.calls[1];
  assert.equal(compact.max_tokens, 512);
  assert.ok(runtime.estimatePromptTokens(compact.messages) + compact.max_tokens + 384 <= 4096);
});

test('fits prompt, output and safety reserve inside advertised model contexts', () => {
  const tinyMessages = [{ role: 'system', content: 'brief' }, { role: 'user', content: 'hi' }];
  for (const contextLength of [1024, 1536, 2048, 3072, 4096, 8192, 12288, 32768]) {
    for (const anonymous of [false, true]) {
      for (const compact of [false, true]) {
        const runtime = makeRuntime({
          apiKey: anonymous ? '' : 'test-key',
          initialModel: 'sized-model',
          modelCards: [{
            id: 'sized-model', context_length: contextLength,
            max_completion_tokens: 4096, supported_parameters: []
          }],
          modelPool: ['sized-model']
        });
        const budget = runtime.getHordeRequestBudget(tinyMessages, 1024, compact);
        assert.ok(
          budget.estimatedPromptTokens + budget.maxTokens + 384 <= budget.contextLimit,
          'context arithmetic failed for ' + contextLength + ', anonymous=' + anonymous + ', compact=' + compact
        );
      }
    }
  }
});

test('preserves an oversized current request instead of silently truncating it', () => {
  const runtime = makeRuntime({ initialModel: 'model-small' });
  const huge = [{ role: 'user', content: 'complete current request ' + 'z'.repeat(50000) }];
  assert.throws(() => runtime.getHordeRequestBudget(huge, 512, true), /preserved your full message/);
});

test('runs repeated model-rotation regression scenarios', async () => {
  for (let iteration = 0; iteration < 25; iteration++) {
    let reads = 0;
    const runtime = makeRuntime({
      readJsonResponse: async () => {
        reads++;
        if (reads === 1) {
          const error = new Error('NoEligibleWorker');
          error.status = 503;
          error.code = 'NoEligibleWorker';
          throw error;
        }
        return { choices: [{ message: { content: 'ok ' + iteration }, finish_reason: 'stop' }] };
      }
    });
    const result = await runtime.sendCompletion(
      conversation(4 + iteration % 10, 250 + iteration * 37),
      1024,
      false
    );
    assert.ok(result.text.startsWith('ok '));
    assert.equal(runtime.calls.length, 2);
    assert.equal(runtime.calls[1].model, 'model-small');
    assert.ok(
      runtime.estimatePromptTokens(runtime.calls[1].messages) +
      runtime.calls[1].max_tokens + 384 <= 4096
    );
  }
});
