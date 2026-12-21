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
