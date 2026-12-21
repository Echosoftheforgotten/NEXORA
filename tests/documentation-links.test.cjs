'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const docsDir = path.join(root, 'docs');
const markdownFiles = [
  path.join(root, 'README.md'),
  ...fs.readdirSync(docsDir).filter(file => file.endsWith('.md')).map(file => path.join(docsDir, file))
];
test('all local Markdown links in the main documentation resolve to files', () => {
  const broken = [];
  for (const file of markdownFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const match of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = match[1].trim();
      if (!target || /^(?:https?:|mailto:|tel:|#)/i.test(target)) continue;
      const localPath = decodeURIComponent(target.split(/[?#]/, 1)[0]);
      if (!localPath) continue;
      const resolved = path.resolve(path.dirname(file), localPath);
      if (!fs.existsSync(resolved)) broken.push(path.relative(root, file) + ' -> ' + target);
    }
  }
  assert.deepEqual(broken, [], 'broken local links: ' + broken.join(', '));
});
test('the FAQ contains practical questions and answers', () => {
  const faq = fs.readFileSync(path.join(docsDir, 'FAQ.md'), 'utf8');
  const questions = [...faq.matchAll(/^### Q:/gm)];
  assert.ok(questions.length >= 12, 'expected at least twelve FAQ entries');
  assert.match(faq, /privacy/i);
  assert.match(faq, /troubleshooting/i);
});
test('a Feature Request issue template exists for contributors', () => {
  const templatePath = path.join(root, '.github', 'ISSUE_TEMPLATE', 'feature_request.yml');
  assert.ok(fs.existsSync(templatePath), 'Feature Request template is missing');
  const template = fs.readFileSync(templatePath, 'utf8');
  assert.match(template, /^name:\s*Feature request/m);
  assert.match(template, /id:\s*summary/);
  assert.match(template, /id:\s*use_case/);
});
