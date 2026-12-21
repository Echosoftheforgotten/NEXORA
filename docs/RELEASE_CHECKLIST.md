# NEXORA release checklist

## Source and automated checks
- [ ] Review the full diff and confirm only intended files changed.
- [ ] Preserve the line-ending convention for index.html.
- [ ] Run all tests with Node.js 22 or later.
- [ ] Confirm every inline JavaScript block parses.
- [ ] Check for duplicate IDs, broken local documentation links and accessibility regressions.
- [ ] Review the browser console for new errors.
- [ ] Verify no credentials, tokens, passwords or private test data entered the commit.

## Functional smoke test
- [ ] Load the published site in a current desktop browser.
- [ ] Load it on a mobile-sized viewport and check for clipped or overlapping controls.
- [ ] Create a conversation, send a simple prompt and continue the same chat.
- [ ] Test a configured provider with a non-sensitive prompt and a user-controlled test key where needed.
- [ ] Check provider errors, timeouts, quota failures, Stop and retry behaviour.
- [ ] Test research at Low and a higher depth; treat sources as references, not guarantees.
- [ ] Check Native separately from Auto.
- [ ] Test chat search, pinning, archiving and deletion.
- [ ] Check memory review and deletion.
- [ ] Export a backup, import it into a test workspace and verify that it contains no API keys.

## Accessibility and privacy
- [ ] Navigate main controls using only a keyboard.
- [ ] Confirm visible focus and sensible focus order.
- [ ] Check labels, dialog names and status announcements.
- [ ] Test zoom and reduced-motion preferences.
- [ ] Confirm the privacy notice describes external provider and research requests.
- [ ] Do not use real sensitive information in test prompts or screenshots.

## GitHub and deployment
- [ ] Confirm the intended commit is on main.
- [ ] Confirm the NEXORA regression workflow passed for that commit.
- [ ] Confirm the GitHub Pages build and deployment succeeded.
- [ ] Open the published site after deployment and perform a final smoke test.
- [ ] Record checks that were not completed as not tested, not passed.

Do not describe untested features as fully verified.
