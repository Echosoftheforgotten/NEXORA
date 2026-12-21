'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = html.indexOf('function isNexoraPlanProposal');
const end = html.indexOf('function isDegenerateRepetition', start);
assert.notEqual(start, -1, 'plan handoff helper functions must exist');
assert.notEqual(end, -1, 'plan handoff helper boundary must exist');

const helpers = new Function(
  html.slice(start, end) +
  '\nreturn { isNexoraPlanProposal, isNexoraPlanExecutionFollowUp, buildNexoraPlanExecutionContext, isNexoraPlanEchoResponse };'
)();

const approvedPlan = [
  '## Plan',
  '1. I will inspect the existing project and identify the relevant files.',
  '2. I will implement the requested changes without removing working features.',
  '3. I will run the regression tests and report the results.'
].join('\n');

test('detects a short start reply after an assistant plan', () => {
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('start', approvedPlan), true);
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('start doing', approvedPlan), true);
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('start doing the work', approvedPlan), true);
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('go ahead and implement the plan', approvedPlan), true);
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('yes, proceed', approvedPlan), true);
});

test('does not treat an unrelated short message as plan approval', () => {
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('start', 'Hello! How can I help you today?'), false);
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('start a new chat', approvedPlan), false);
  assert.equal(helpers.isNexoraPlanExecutionFollowUp('what is the plan?', approvedPlan), false);
});

test('execution handoff preserves the approved plan and tells the model to do the work', () => {
  const context = helpers.buildNexoraPlanExecutionContext('start', approvedPlan);
  assert.match(context, /\[NEXORA PLAN EXECUTION HANDOFF\]/);
  assert.match(context, /Execute the approved work now/);
  assert.match(context, /Do not restate, paraphrase, summarize or reformat the plan/);
  assert.ok(context.includes(approvedPlan));
});

test('detects a response that simply repeats the previous plan', () => {
  assert.equal(helpers.isNexoraPlanEchoResponse(approvedPlan, approvedPlan), true);
  assert.equal(helpers.isNexoraPlanEchoResponse(approvedPlan.toUpperCase(), approvedPlan), true);
});

test('does not reject a concrete implementation result as a plan echo', () => {
  const result = 'I updated the form validation, added a regression test for the empty input case, and confirmed the test passes.';
  assert.equal(helpers.isNexoraPlanEchoResponse(result, approvedPlan), false);
});

test('plan handoff is initialized before any code reads the follow-up flag', () => {
  const handoffPosition = html.indexOf('const planExecutionContext = buildNexoraPlanExecutionContext(typedText, previousAssistantText)');
  const usePosition = html.indexOf('const preserveConversationHistory = isClearFollowUp(typedText) || planExecutionFollowUp');
  assert.ok(handoffPosition >= 0);
  assert.ok(usePosition > handoffPosition, 'planExecutionFollowUp must be initialized before it is read');
});

test('the marked handoff is attached to the latest user request', () => {
  assert.ok(html.includes('planExecutionContext ?'));
  assert.match(html, /PLAN-TO-EXECUTION HANDOFF/);
});

test('short plan approvals activate the coding follow-up route', () => {
  assert.match(html, /const planExecutionHandoff = \/\[NEXORA PLAN EXECUTION HANDOFF\]\/i\.test\(latestUserText\)/);
  assert.match(html, /const codingFollowUp = planExecutionHandoff \|\|/);
  assert.match(html, /codingFollowUp && isCodingRequest\(recentContext\)/);
});

test('provider responses that echo the plan are rejected before display', () => {
  assert.match(html, /planExecutionHandoff && isNexoraPlanEchoResponse\(answer, previousAssistantPlan\)/);
  assert.match(html, /repeated the previous plan instead of executing it/);
});

test('Native receives the handoff and avoids normal retrieval fallbacks', () => {
  assert.match(html, /activeNativePlanExecutionContext = planExecutionContext/);
  assert.match(html, /activeNativePlanExecutionContext \? null : buildNativeEvidenceAnswer/);
  assert.match(html, /isNexoraPlanEchoResponse\(generated\.text, activeNativePlanSource\)/);
});
