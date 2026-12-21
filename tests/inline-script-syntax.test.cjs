'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)]
  .filter(match => !/\bsrc\s*=/i.test(match[1]))
  .filter(match => !/type\s*=\s*["'](?:application\/json|application\/ld\+json|text\/template)["']/i.test(match[1]));
test('the main page contains inline JavaScript', () => assert.ok(scripts.length > 0));
for (const [index, match] of scripts.entries()) {
  test('inline JavaScript block ' + (index + 1) + ' parses', () => {
    assert.doesNotThrow(() => new vm.Script(match[2], { filename: 'index.html:inline-script-' + (index + 1) }));
  });
}
