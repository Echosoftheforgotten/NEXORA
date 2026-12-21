# NEXORA architecture overview

This is a high-level guide to the current repository layout. It describes responsibilities, not a guarantee that every integration is available in every build.

## Application entry point
The primary browser application is index.html. It contains the page structure, styling and application scripts so the project can be served as a static site. NEXORA_207_APIs.html is a separate reference catalogue, not the main application entry point.

## Workspace and presentation
The workspace renders conversations, controls, settings, dialogs and status messages. It is designed for modern browsers and adapts to smaller screens. Browser and assistive-technology behaviour still needs release-by-release verification.

## Conversation and memory storage
The storage layer uses IndexedDB when available. It keeps conversations and memories in separate stores and maintains a localStorage fallback or recovery snapshot. The application exposes a readiness promise so UI code can wait for storage initialization.

The localStorage snapshot is intentionally smaller than the complete workspace. It is not the only backup.

## Same-chat conversation context

Before a provider request, NEXORA scans a bounded window of the active chat and groups messages into user/assistant exchanges. A local relevance scorer selects topic-matching exchanges and preserves the immediate prior exchange for clear short follow-ups. Unrelated topic switches do not automatically inherit the previous answer. Selected history is returned in chronological order, while the current user request is kept as the final provider turn.

Cloud-provider history targets are capped at an estimated 8,000 tokens for ordinary conversations and 10,000 for coding conversations. These are conservative application estimates, not provider tokenizer guarantees; provider-specific context checks and compaction remain authoritative. NEXORA Native uses the same selector with a much smaller 240-token estimated history target because its local runtime has a constrained 1,600-byte-token generation window. Native also bounds the carried plan context and places the current question last so a long plan cannot push the question out of the retained window. Older chat summaries are included only when relevant or explicitly requested.

## AI provider routing
The application supports explicit provider selection and Auto. Current provider identifiers include Auto, AI Horde, OpenRouter, Gemini and NEXORA Native. Provider catalogues, authentication requirements, output limits and quotas are partly controlled by external services.

Auto is separate from Native; Native must be selected explicitly.

## Research catalogue
Research requests use a catalogue of public information sources and browser-compatible request strategies. The depth selector controls how many sources the application may attempt: Low 3, Medium 8, High 15 and MAX up to 315.

A catalogue entry is not a guarantee of availability, freshness, accuracy or successful browser access.

## Local model and utilities
The Native route performs on-device inference and includes local utility behaviour such as calculation. Performance depends on device resources, browser support and the model included in the current build.

## Design constraints
- Keep credentials out of source files and repository history.
- Treat provider responses and retrieved content as untrusted input.
- Preserve conversation history and avoid silently discarding the current user request.
- Handle rate limits, unavailable providers, network errors and timeouts clearly.
- Keep storage compatibility and provide a recovery route.
- Make important controls keyboard accessible and provide clear status feedback.
- Avoid mandatory paid dependencies without maintainer approval.

See [Testing](TESTING.md) and [Known limitations](KNOWN_LIMITATIONS.md).
