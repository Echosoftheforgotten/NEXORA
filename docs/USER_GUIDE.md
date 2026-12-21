# NEXORA user guide

Labels and available controls may vary between releases.

## Open the application
Use the [official NEXORA GitHub Pages site](https://echosoftheforgotten.github.io/NEXORA/) or open the main HTML entry point in a modern browser. The hosted site is recommended for the current published build.

## Choose an AI route
Open AI setup and review the available routes:
- **Auto** selects from configured remote routes. It does not silently select NEXORA Native.
- **AI Horde** uses a community worker pool; worker availability and response time vary.
- **OpenRouter** requires a compatible provider key and follows the current application's free-route restrictions.
- **Gemini** requires a Google AI API key and follows Google's quota and billing settings.
- **NEXORA Native** runs the local model in the browser; speed and capability depend on the device and browser.

Only configure a key for a provider you intend to use. Review the provider's terms and privacy policy first.

## Start and organize conversations
Enter a prompt and send it. Workspace controls may let you search, pin, archive, rename or delete conversations. Earlier messages can be supplied as context when you continue in the same chat.

Do not treat chat history as a guaranteed permanent archive. Browser data can be cleared, storage can be limited and device profiles are separate.

## Adjust the response
Research depth offers Low (3 APIs), Medium (8 APIs), High (15 APIs) and MAX (up to 315 catalogue sources). More sources do not guarantee better evidence: some services may be unavailable, rate-limited or out of date.

Writing style offers Adaptive, Concise, Balanced, Detailed and Creative. Response length offers Auto, Short, Standard, Long and Max. Provider output limits still apply.

## Manage memory and backups
Use Memory to review and manage saved personal memory. Use Backup to export conversations and memories or import an existing NEXORA backup. Backup files contain conversation text and saved memories but exclude provider settings and stored API keys. Keep backups private.

Export a backup before clearing browser data, changing browser profiles or troubleshooting possible storage loss.

## Understand provider errors
A provider may be offline, out of quota, busy, missing an available worker, rejecting a key or applying a context limit. See [Troubleshooting](TROUBLESHOOTING.md). Never share a key or unredacted request log publicly.
