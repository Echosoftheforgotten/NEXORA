'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const normalizedHtml = html.replace(/\r\n/g, '\n');
const helperStart = normalizedHtml.indexOf('  function isEscapedNexoraMathCharacter(source, index) {');
const helperEnd = normalizedHtml.indexOf('  // ==========================================\n  // Safely render Markdown', helperStart);
assert.notEqual(helperStart, -1, 'math normalization helpers must exist');
assert.notEqual(helperEnd, -1, 'math normalization helpers must have a clear boundary');
const helperSource = normalizedHtml.slice(helperStart, helperEnd);
const normalizeMath = new Function(helperSource + '\nreturn normalizeNexoraLatexPercentages;')();
const tick = String.fromCharCode(96);
const fence = tick.repeat(3);

test('escapes unescaped numeric percentages in inline and display math', () => {
  assert.equal(normalizeMath('Rate: $48.15%$'), 'Rate: $48.15\\%$');
  assert.equal(normalizeMath('$$20% + 5%$$'), '$$20\\% + 5\\%$$');
  assert.equal(normalizeMath('\\(20%\\) and \\[5%\\]'), '\\(20\\%\\) and \\[5\\%\\]');
});

test('escapes same-line percent signs in math text without swallowing the formula', () => {
  assert.equal(normalizeMath('$20% off$'), '$20\\% off$');
  assert.equal(normalizeMath('\\(discount 20% of the total\\)'), '\\(discount 20\\% of the total\\)');
});

test('preserves already escaped percent signs and multiline TeX comments', () => {
  assert.equal(normalizeMath('$48.15\\%$'), '$48.15\\%$');
  assert.equal(normalizeMath('$$x % keep this comment\n+ y$$'), '$$x % keep this comment\n+ y$$');
});

test('does not rewrite inline, fenced, or indented code', () => {
  const inline = tick + '$48.15%$' + tick + ' and $20%$';
  assert.equal(normalizeMath(inline), tick + '$48.15%$' + tick + ' and $20\\%$');
  const fenced = fence + 'tex\n$48.15%$\n' + fence + '\n$20%$';
  assert.equal(normalizeMath(fenced), fence + 'tex\n$48.15%$\n' + fence + '\n$20\\%$');
  assert.equal(normalizeMath('    $48.15%$\n$20%$'), '    $48.15%$\n$20\\%$');
});

test('normalization is idempotent and runs before Markdown parsing', () => {
  const sample = '$48.15%$ and \\(20%\\)';
  assert.equal(normalizeMath(normalizeMath(sample)), normalizeMath(sample));
  assert.match(normalizedHtml, /normalizeNexoraLatexPercentages\(\s*normalizeNexoraRainbowMath\(/);
});

test('KaTeX retains diagnostics, disables trusted commands, and retries one failed render', () => {
  const renderStart = normalizedHtml.indexOf('  function renderNexoraMath(element) {');
  const renderEnd = normalizedHtml.indexOf('  // ==========================================\n  // NEXORA RAINBOW LATEX REPAIR', renderStart);
  assert.notEqual(renderStart, -1);
  assert.notEqual(renderEnd, -1);
  const renderer = normalizedHtml.slice(renderStart, renderEnd);
  assert.match(renderer, /strict:\s*'warn'/);
  assert.match(renderer, /trust:\s*false/);
  assert.match(renderer, /output:\s*'htmlAndMathml'/);
  assert.match(renderer, /retryCount\s*<\s*1/);
  assert.match(renderer, /window\.setTimeout/);
  assert.match(renderer, /delete element\.dataset\.nxMathRendered/);
});

test('converts fenced math, LaTeX, and TeX blocks to renderable display math', () => {
  const start = normalizedHtml.indexOf('  function convertNexoraMathFences(value) {');
  const end = normalizedHtml.indexOf('  // ==========================================\n  // Safely render Markdown', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const converter = new Function(normalizedHtml.slice(start, end) + '\nreturn convertNexoraMathFences;')();
  const tick = String.fromCharCode(96).repeat(3);

  assert.equal(converter(tick + 'math\n\\int_0^1 x^2 dx\n' + tick), '$$\\int_0^1 x^2 dx$$');
  assert.equal(converter('~~~latex\nx = 2\n~~~'), '$$x = 2$$');
  assert.equal(converter(tick + 'tex\n$$x+y$$\n' + tick), '$$x+y$$');
  const code = 'const rate = 20%;';
  assert.equal(converter(tick + 'javascript\n' + code + '\n' + tick), tick + 'javascript\n' + code + '\n' + tick);
  assert.equal(converter(tick + 'math\nx+y'), tick + 'math\nx+y');
});

test('rainbow retry wording enables color commands without enabling them for unrelated prompts', () => {
  const start = normalizedHtml.indexOf('  function hasExplicitNexoraRainbowIntent(element) {');
  const end = normalizedHtml.indexOf('  function normalizeNexoraRainbowSegment', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const detector = new Function(normalizedHtml.slice(start, end) + '\nreturn hasExplicitNexoraRainbowIntent;')();
  const makeElement = prompt => {
    const userMessage = {
      classList: { contains: name => name === 'message' || name === 'user' },
      querySelector: () => ({ textContent: prompt }),
      previousElementSibling: null
    };
    const assistantMessage = { previousElementSibling: userMessage };
    return { closest: () => assistantMessage };
  };

  assert.equal(detector(makeElement('rainbow does not work try again')), true);
  assert.equal(detector(makeElement('Please show coloured text using KaTeX')), true);
  assert.equal(detector(makeElement('Do not use rainbow colours')), false);
  assert.equal(detector(makeElement('Explain fractions')), false);
});

test('rainbow color commands survive only when color intent is present', () => {
  const start = normalizedHtml.indexOf('  function readNexoraTexGroup(source, openIndex) {');
  const end = normalizedHtml.indexOf('  function isEscapedNexoraMathCharacter', start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const colors = new Function(normalizedHtml.slice(start, end) + '\nreturn normalizeNexoraRainbowMath;')();

  assert.equal(colors('$\\textcolor{red}{R}$', true), '$\\textcolor{red}{R}$');
  assert.equal(colors('$\\textcolor{red}{R}$', false), '$R$');
});
