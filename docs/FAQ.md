# NEXORA frequently asked questions

## Getting started

### Q: What is NEXORA?
NEXORA is a browser-based AI workspace for conversations, coding assistance, research and everyday questions.

### Q: Where should I open it?
Use the [official GitHub Pages site](https://echosoftheforgotten.github.io/NEXORA/). The repository's main entry point is index.html. Local files can behave differently because browsers apply origin, storage and network restrictions.

### Q: Does NEXORA require an account?
The current browser application can be opened as a public website. A third-party provider may require its own account or API key.

## AI providers

### Q: Can I use NEXORA without an API key?
Some routes support anonymous or local use, but availability and limits vary. AI Horde can attempt anonymous access, which may have tighter limits or fewer workers. NEXORA Native runs locally and does not require a remote AI key for local inference.

### Q: What does Auto do?
Auto tries configured remote routes and fallbacks supported by the current build. It does not automatically switch to NEXORA Native. Select Native explicitly for local inference.

### Q: Why does AI Horde say there are no eligible workers?
AI Horde relies on a community worker pool. A model can appear in a catalogue while having no worker available when a request is sent. Retry later or select another supported route.

### Q: Why did a provider reject my key?
Check that the key belongs to the selected provider, has not been revoked, and is permitted to use the requested model or API. Check quota and billing settings. Never paste a key into an issue or screenshot.

### Q: Is every provider free?
No. Third parties control their own pricing, quotas, eligibility and terms. A provider can change or discontinue a free tier without notice. Key-based services may have account-specific billing settings.

## Research and answers

### Q: What does research depth change?
It changes how many catalogue sources NEXORA may try: Low (3 APIs), Medium (8 APIs), High (15 APIs) or MAX (up to 315 catalogue sources). It does not guarantee every source responds or every result is relevant.

### Q: Why is MAX slower or incomplete?
Higher depth can create more network requests. Public APIs and relay services may be slow, unavailable, blocked by browser restrictions or rate-limited. Start with a lower depth for a simple question.

### Q: Can I trust every generated answer?
No. AI-generated answers and retrieved sources can be incomplete, misleading or wrong. Verify important claims against reliable primary sources, especially for high-impact decisions.

### Q: Why did a long answer stop early?
The selected model or provider may have output, context or time limits, or a quota. NEXORA may attempt supported continuation or retry behaviour, but cannot exceed provider limits.

## Data and storage

### Q: Where are my conversations stored?
The application uses browser IndexedDB when available and a localStorage recovery path or snapshot. This is browser-local storage, not a guaranteed cloud backup. Data may not appear in another browser, device, profile or origin.

### Q: Are prompts always private to my device?
No. A remote AI route sends the prompt and relevant context to that provider. Research features may contact public APIs and relay services. Read [Privacy and data handling](PRIVACY_AND_DATA.md) before sending sensitive information.

### Q: Are API keys included in backups?
No. NEXORA backup exports exclude provider settings and stored API keys. Backups do include conversation text and saved memories, so treat them as private.

### Q: How do I stop a key from persisting on this device?
In AI setup, turn off remember-on-device and save the settings. This removes the persistent key entry when browser storage is available. Older saved keys may remain until this preference is changed.

## Help

For common setup and provider problems, see the [troubleshooting guide](TROUBLESHOOTING.md).

### Q: Where do I report a bug or suggest a feature?
Open an issue using the Bug report or Feature request template. Include the application version, browser, operating system and reproduction steps. Remove secrets and private chat content first.

### Q: How do I report a vulnerability?
Do not publish exploit details in an ordinary issue. Follow the private reporting instructions in [SECURITY.md](../SECURITY.md).
