# NEXORA troubleshooting

Start with the least disruptive checks. Export a backup before clearing site data or changing browser profiles.

## Blank page or incomplete loading
1. Reload the official GitHub Pages site.
2. Try a current browser with extensions temporarily disabled.
3. Check the browser console for a JavaScript error or blocked resource.
4. Confirm the Pages deployment completed successfully in the repository's Actions tab.
5. Avoid clearing browser storage until you have exported a backup where possible.

If the issue happens only when opening the HTML file directly, try the hosted site. File origins can impose different storage and network rules.

## No AI answer appears
1. Open AI setup and confirm the selected route.
2. Check your network connection and the provider's status, quota and usage limits.
3. For a key-based provider, confirm that the key is current and belongs to that provider.
4. Try a shorter test prompt and another supported route.
5. Check whether the error mentions a context limit, rate limit, timeout or unavailable worker.

Do not repeatedly retry a provider that is clearly returning a quota or account error.

## AI Horde reports no eligible worker
AI Horde availability depends on community workers. Retry later, or try a different supported model or provider. A model listing does not guarantee a worker is online at request time.

## Prompt or conversation is too long
NEXORA has context-budget and compact-retry handling for supported routes. If the current request itself is too large, the application may ask you to shorten it rather than silently dropping part of that request.

Keep the question focused or split a large task into clearly labelled sections. Do not remove important details just to force a response.

## Conversations or memories are missing
1. Confirm you are using the same browser, profile and site origin as before.
2. Check the Memory and Backup controls.
3. If data is visible, export a backup before making changes.
4. Do not clear site data while trying to recover information.
5. After importing a backup, allow the application to reload and check the conversation list.

Different origins, including the hosted site and a local file, have separate browser storage.

## An API key is not remembered
Keys are held in the current browser session by default. Persistent device storage is optional. Check remember-on-device and confirm the browser allows site storage.

Avoid saving keys on shared computers. Browser storage is not a secure secrets vault against malicious extensions or script execution on the same origin.

## Research results are missing or sparse
1. Lower the research depth and retry.
2. Check whether the source itself is available.
3. Retry later if a source or relay service is rate-limited or offline.
4. Compare the result with the source's own website.

Depth controls attempted sources, not guaranteed successful results.

## Voice or microphone controls do not work
Check browser microphone permission, operating-system input settings and whether the page is running in a context that permits microphone access. Voice support varies by browser and device.

## Report a reproducible bug
Use the Bug report issue template. Include the commit or version, browser and operating system, reproduction steps, expected result, actual result and redacted errors. Never attach keys, passwords, private conversations or other people's data. For vulnerabilities, follow [SECURITY.md](../SECURITY.md).
