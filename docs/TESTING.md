# Testing NEXORA

The repository uses Node.js built-in test and assertion modules. The regression suite does not require installing an npm dependency tree.

## Requirements
- Node.js 22 or later.
- A checkout of the repository.
- Run commands from the repository root.

## Run the full automated suite

    node --test tests/*.test.cjs

The suite covers the AI Horde context budget and fallback path, conversation-history contracts, inline JavaScript syntax, basic HTML integrity, accessibility affordances, output escaping, browser-storage migration behaviour and documentation links.

## Run one test file

    node --test tests/storage-regression.test.cjs

## Check test-file syntax

    for file in tests/*.test.cjs; do node --check "$file" || exit 1; done

## What automated tests do not prove
Static and unit tests cannot prove that every browser feature works on every device. They do not guarantee a live AI provider response, current model availability, API quota, voice operation or screen-reader compatibility.

Complete the manual checks in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). GitHub Actions and the Pages deployment should be successful for the commit being published.
