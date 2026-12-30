# NEXORA

**Copyright (c) 2026 NEXORA. All rights reserved.**

**Your space to think.**

NEXORA is a browser-based AI assistant project focused on conversations, coding assistance, and research workflows in one workspace.

This repository contains the NEXORA application and its supporting project files. Features and integrations can change between versions; use the current application and release notes as the source of truth for what is available in a particular build.

## Project goals

- Provide a focused workspace for AI conversations.
- Make it easier to organize chats, including features such as search, pinning, and archiving where available.
- Support configurable AI-provider connections.
- Bring public research and reference sources into the assistant workflow.
- Keep the application practical to run in a modern web browser.

## AI providers and research integrations

NEXORA has been developed with a preference for free-to-access AI options and public information sources. Depending on the version and configuration, integrations may include AI Horde, free model routes from OpenRouter, and public research or reference APIs.

Third-party providers set their own availability, model catalogues, rate limits, terms, and privacy practices. These can change independently of NEXORA. NEXORA does not guarantee uninterrupted access to third-party services or that a provider will continue to offer a free tier.

Check the current source code and in-app settings for the integrations enabled in your copy. Do not assume every integration mentioned in an older release is still available.

## Getting started

1. Download or clone the repository using the access and permissions granted by the project owner.
2. Open the project's main HTML entry point in a modern browser, or use a local web server if required by the current build.
3. Open NEXORA and review its provider and settings controls.
4. Configure only the credentials required by the provider you choose.
5. Test a basic conversation before testing provider-specific coding or research features.

The exact entry point and setup steps may change. Follow any instructions published with the version you are using.

## Protect your credentials

- Never commit API keys, access tokens, passwords, or private configuration.
- Do not paste secrets into public issues, pull requests, screenshots, or logs.
- Use provider-side controls to revoke or rotate an exposed key.
- Read the privacy and retention terms of a third-party service before sending it information.

For vulnerability reports, follow [SECURITY.md](SECURITY.md).

## Documentation

The [documentation hub](docs/README.md) includes a [user guide](docs/USER_GUIDE.md), [FAQ](docs/FAQ.md), [troubleshooting guide](docs/TROUBLESHOOTING.md), [privacy and data guide](docs/PRIVACY_AND_DATA.md), [architecture overview](docs/ARCHITECTURE.md), [known limitations](docs/KNOWN_LIMITATIONS.md), [testing guide](docs/TESTING.md), and [release checklist](docs/RELEASE_CHECKLIST.md).

To run the automated regression suite, use Node.js 22 or later from the repository root:

    node --test tests/*.test.cjs

## Community and project policies

- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Accessibility Statement](ACCESSIBILITY.md)
- [License](LICENSE)

Use GitHub Issues for ordinary bug reports and feature proposals. Do not use public issues to disclose security vulnerabilities or private information.

## License and permissions

**NEXORA is proprietary. All rights are reserved.** Public visibility of this repository does not grant permission to copy, modify, redistribute, sublicense, or commercially use the project. See [LICENSE](LICENSE) and contact the project owner for permission.
