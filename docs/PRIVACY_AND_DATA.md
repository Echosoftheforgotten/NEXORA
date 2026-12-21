# Privacy and data handling

This page explains data flows visible in the current browser application. It is not a substitute for third-party provider terms or privacy policies.

## Browser-local workspace data
NEXORA uses IndexedDB for conversations and saved memories when available. It also maintains a localStorage fallback or recovery snapshot. Browser storage can be limited, cleared, evicted or separated by browser profile and site origin.

Local storage is not a cloud backup and is not guaranteed permanent. Use the in-app Backup control to export conversations and memories regularly.

## Prompts sent to remote services
When a remote AI provider is selected, NEXORA sends the current prompt and relevant conversation context to that provider. Research may contact public information APIs and relay or proxy services.

Depending on the route, those third parties may receive request content, the requested URL or topic, network metadata and the IP address associated with the request. Review each provider's terms, privacy policy, retention settings and account controls.

NEXORA Native performs local inference in the browser. Research requests or optional coding delegation can still contact external services when those features are enabled.

## API keys
Provider keys are held in browser session storage for the active session. The remember-on-device option can also save keys in localStorage. Older keys saved by a previous build may remain persisted until the preference is changed.

Browser storage is not an encrypted secrets vault. Anyone with access to the browser profile, or code executing in the same origin, may be able to access stored values. Do not save keys on public or shared computers. Revoke a key with its provider if you believe it was exposed.

Never commit keys to GitHub or include them in screenshots, public issues, logs or source files.

## Backups
NEXORA backup exports include conversation text and saved memories. They exclude provider settings and stored API keys. A backup may still contain sensitive information typed into chats. Protect it like a private document.

## Memory controls
Use the in-app Memory controls to review, edit or remove saved memory. Memory is browser-local. Deleting a memory item does not necessarily delete the same information from conversation history or an exported backup.

## Third-party data practices
NEXORA cannot guarantee how an external AI provider, research API, public proxy or relay stores, processes, logs or deletes data. Policies can change. Do not send passwords, authentication codes, payment details, private records or information you are not authorized to share.

For suspected vulnerabilities, use the private reporting route described in [SECURITY.md](../SECURITY.md).
