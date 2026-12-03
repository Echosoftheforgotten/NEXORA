# Contributing to NEXORA

Thank you for your interest in NEXORA. Read these guidelines before opening an issue or proposing a change.

## Important: proprietary project

NEXORA is distributed under a proprietary, all-rights-reserved license. Repository visibility does not grant permission to copy, modify, redistribute, sublicense, or commercially exploit the source code.

Do not submit code, assets, documentation, or other material unless you have the right to provide it and have obtained any permission required by the project owner. A pull request does not automatically transfer ownership or grant you a license to use the project. Any assignment or permission required for an accepted contribution must be agreed separately in writing.

For permission questions, contact the project maintainer before preparing a contribution.

## Reporting a bug

Use the **Bug report** issue template. Include:

- A specific title and a clear description.
- The NEXORA version or commit, if known.
- Browser and operating-system details.
- Steps to reproduce the problem.
- Expected behaviour and actual behaviour.
- Relevant console errors or logs, with all secrets and personal information removed.

Do not post API keys, tokens, passwords, private user data, or unredacted configuration.

## Suggesting a feature

Use the **Feature request** issue template. Explain the problem, the proposed behaviour, and why the feature would help. Include a short example where useful.

## Expectations for approved changes

For a change approved by the maintainer:

- Keep the change focused and explain its purpose.
- Preserve existing behaviour unless a change is intentional and documented.
- Do not add mandatory paid services or paid API dependencies without prior approval.
- Never hard-code credentials or secrets.
- Handle network errors, timeouts, rate limits, and unavailable third-party services gracefully.
- Avoid unnecessary dependencies and regressions in browser compatibility.
- Consider keyboard access, readable contrast, clear labels, and screen-reader support.
- Test the affected feature in the browsers and devices available to you.
- Document user-visible changes and any new configuration requirements.

## Pull request process

1. For substantial work, open an issue and wait for maintainer direction before coding.
2. Submit your pull request using the repository's pull request template.
3. Describe what changed, why it changed, and how you tested it.
4. Respond constructively to review feedback.
5. Keep unrelated formatting, generated files, and drive-by changes out of the pull request.

The maintainer may request revisions, decline a proposal, or close a pull request. Submission does not guarantee acceptance or grant permission to use NEXORA.

## Security reports

Do not disclose exploitable vulnerabilities in public issues. Follow [SECURITY.md](SECURITY.md).

## Questions

For questions about permissions, project use, or contribution arrangements, contact the project maintainer through the contact method published on the official repository page.
