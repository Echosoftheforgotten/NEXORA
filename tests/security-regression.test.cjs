'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function extractBetween(startMarker, endMarker) {
  const start = html.indexOf(startMarker);
  assert.notEqual(start, -1, 'missing source marker: ' + startMarker);
  const end = html.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, 'missing source marker: ' + endMarker);
  return html.slice(start, end);
}
const escapeHtmlSource = extractBetween('function escapeHtml(s) {', 'function toast(');
const escapeAttributeSource = extractBetween('function escapeAttribute(value) {', 'function updateProviderLabels()');
const escapeHtml = new Function(escapeHtmlSource + '\nreturn escapeHtml;')();
const escapeAttribute = new Function(escapeAttributeSource + '\nreturn escapeAttribute;')();
test('chat text HTML escaping encodes markup-significant characters', () => {
  const escaped = escapeHtml('<img src=x onerror="run()">&\'');
  assert.equal(escaped, '&lt;img src=x onerror=&quot;run()&quot;&gt;&amp;&#39;');
});
test('attribute escaping encodes quotes and angle brackets', () => {
  const escaped = escapeAttribute('" onfocus="run() <tag> & \'');
  assert.equal(escaped, '&quot; onfocus=&quot;run() &lt;tag&gt; &amp; &#39;');
});
test('generated Markdown HTML passes through an explicit sanitizer allow-list', () => {
  assert.match(html, /window\.DOMPurify\.sanitize\s*\(/);
  assert.match(html, /ALLOWED_TAGS\s*:\s*\[/);
  assert.match(html, /ALLOWED_ATTR\s*:\s*\[/);
});
test('rendered links allow only safe protocols and protect new tabs', () => {
  assert.match(html, /\['http:',\s*'https:',\s*'mailto:'\]\.includes\(url\.protocol\)/);
  assert.match(html, /link\.rel\s*=\s*'noopener noreferrer'/);
  assert.match(html, /link\.removeAttribute\('href'\)/);
});
