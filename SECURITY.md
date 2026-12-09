<!-- banner -->
<!-- title: Security policy -->
<a id="security-policy"></a>

<p align="center"><img src="assets/brand/readme/banners/security.svg" alt="Security policy" width="100%"></p>

We take the security of the community's website and members seriously. Thank you for helping keep it safe.

## Supported versions

| Version | Supported |
|---|:-:|
| Production website (latest `main`) | ✅ |
| Older builds, forks and previews | ❌ |

The project is in **Phase 0 (planning)**. This policy applies from the first public deployment.

## Reporting a vulnerability

> [!IMPORTANT]
> Please **don't** open a public issue, discussion or pull request for a security problem.

1. Message the organisers privately through [Meetup](https://www.meetup.com/awsaimlindia/), or use GitHub's **Report a vulnerability** button under the Security tab once private reporting is turned on.
2. Tell us what you found, where it is, how to reproduce it, and the impact you expect.
3. Give us reasonable time to fix it before you share it publicly.

| What we do | When |
|---|---|
| Acknowledge your report | Within **3 days** |
| Share a first assessment | Within **7 days** |
| Credit you in the release notes | If you'd like |

## Scope

**In scope:** this repository, the production website, its build pipeline and the event sync automation.

**Out of scope:** Meetup, Cloudflare, Supabase and GitHub themselves (please report to those vendors), social engineering, physical attacks, and denial-of-service testing.

## Our security baseline

| Control | How |
|---|---|
| Standard | OWASP ASVS Level 2, mapped to every Release 1 feature |
| Threat model | STRIDE across every trust boundary, 14 threats with controls |
| Data access | Row Level Security on every table; the public can only read |
| Untrusted input | Feed data validated, size-limited and sanitised before rendering |
| Browser | Strict Content Security Policy, HSTS, `frame-ancestors 'none'` |
| Secrets | Only in GitHub, Cloudflare and Supabase secret stores; rotation runbook |
| Supply chain | Lockfile, Dependabot, CodeQL, secret scanning, approval for new dependencies |
| Accounts | Two-factor authentication on every admin account, branch protection |

<p align="center"><img src="assets/brand/readme/footer.svg" alt="" width="100%"></p>
