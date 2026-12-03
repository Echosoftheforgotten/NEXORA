# Security Policy

## Supported versions

Security issues should be reported against the latest version published by the project. Older versions may not receive security fixes. Check the repository's releases or project announcements for the current version and support status.

## Reporting a vulnerability

**Please do not report exploitable vulnerabilities in a public GitHub issue.**

Use GitHub's **Report a vulnerability** option in the repository's Security tab when private vulnerability reporting is enabled.

If that option is unavailable, contact the maintainer using a private contact method published on the official NEXORA repository page. Do not guess or use an unverified email address.

A useful report may include:

- A concise description of the suspected vulnerability.
- The affected version, file, or component.
- Safe, reproducible steps demonstrating the issue.
- The potential impact.
- A suggested mitigation, if you have one.

Do not include real API keys, passwords, access tokens, private user data, or other secrets. Redact logs and screenshots.

## What to expect

The maintainer will review the report and may request additional information. Confirmed issues will be assessed for severity and possible remediation. Please coordinate disclosure with the maintainer and avoid publicly sharing details of an unpatched vulnerability.

## Safe testing

Only test systems and accounts that you own or have explicit permission to assess. Do not disrupt third-party services, access other users' data, or perform destructive testing.

## Exposed credentials

If a credential is exposed, revoke or rotate it with the relevant provider as soon as possible. Removing a secret from the latest commit does not ensure that it has been removed from repository history, forks, logs, caches, or external copies.
