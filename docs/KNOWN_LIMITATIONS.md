# Known limitations

This page records constraints that users and maintainers should account for. Absence from this list does not mean a feature is guaranteed to work in every environment.

## Third-party services
AI providers, community worker pools, research APIs and relay services can be unavailable, slow, rate-limited, changed or discontinued. NEXORA cannot guarantee uptime, free-tier eligibility, model availability or response quality.

## Browser differences
Local model inference, storage APIs, file access, clipboard, speech recognition and microphone permissions vary across browsers, devices and operating systems. A feature may be unavailable or slower on another device.

## Local storage
Browser storage is profile- and origin-specific. It can be cleared, limited or evicted. The compact recovery snapshot is not a substitute for a regular exported backup.

## Privacy boundaries
Using a remote provider sends prompts and relevant context to that provider. Research can contact public APIs and relay services. The application cannot guarantee third-party retention or training practices.

## Live connectivity checks
The in-app diagnostic runner checks local configuration and helper behaviour. It deliberately does not send prompts, API keys or chat content to verify live provider connectivity. A successful local diagnostic is not proof that an external provider is reachable.

## Accessibility verification
The project includes accessibility affordances and regression checks, but this is not a certification of full WCAG conformance. Real keyboard, screen-reader, zoom and mobile testing remains necessary for each release.

## End-to-end testing
Automated repository tests verify selected source and regression contracts. They do not replace testing the published site in real browsers or checking live third-party providers with a user-controlled test account.
