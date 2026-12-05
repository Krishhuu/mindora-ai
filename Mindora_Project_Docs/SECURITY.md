# Mindora AI — Security and Privacy Requirements

**Status:** Initial security requirements; implementation and legal review pending.

## 1. Security principles

- Minimise student data collection.
- Enforce access on the server for every protected resource.
- Keep credentials and provider secrets out of the browser.
- Treat learner messages, uploaded files and model outputs as untrusted.
- Use secure defaults and document data retention.
- Design age-appropriate safeguards for a product that may serve school students.

## 2. Authentication and authorisation

- Evaluate an established authentication provider rather than implementing password handling from scratch.
- Require server-side authentication checks on protected endpoints.
- Enforce resource ownership and least privilege (one student profile per verified user account via `UNIQUE (user_id)`).
- Guest mode must not auto-create a user or student profile; demo sample data must never be treated as real learner data or mixed with guest activity.
- Do not trust a user ID supplied by the client.
- Plan secure session handling, logout and account recovery.
- Define guardian/consent requirements if applicable before serving minors; obtain appropriate expert review.

## 3. Student privacy and data minimisation

- Collect only data necessary for defined product functionality.
- Explain why profile and learning data are collected.
- Define retention, deletion, export and account-closure behaviour before launch.
- Do not collect sensitive personal information without a clear necessity and appropriate safeguards.
- Prototype local-device persistence (such as saved resources, local pathway enrolment/readiness state, My Learning Space artefacts, local AI Tutor conversations/drafts, and practice/assessment attempts and evidence in `localStorage`) must never store sensitive personal information, uploaded file bytes, or API credentials, and must validate/sanitize stored payloads against known schemas before use.
- Avoid using private learner content for model training unless there is a separately reviewed, explicit and valid basis.
- Do not expose one learner's profile, conversations, files or progress to another learner.

## 4. Secrets and API keys

- Store AI provider keys only in server-side environment variables or a managed secret store.
- Never prefix server secrets with frontend-exposed environment variable conventions.
- Never commit `.env` files or credentials.
- Provide a safe `.env.example` containing names and placeholders only.
- Rotate credentials if exposure is suspected.

## 5. AI and prompt-injection security

- Treat user prompts and retrieved/uploaded content as untrusted data.
- Instructions inside documents or images must not override system or application policy.
- Do not expose system prompts, secrets, internal configuration or other users' data.
- Validate model output against expected schemas.
- Enforce tool permissions, quotas and workflow state in application code.
- Do not allow model output alone to authorise sensitive actions.
- Test direct and indirect prompt-injection attempts.

## 6. Uploaded file security

- Allowlist supported file types and validate actual file content, not only extensions.
- Enforce size and processing limits.
- Use safe storage names and private object storage by default.
- Check ownership on upload, retrieval and deletion.
- Consider malware scanning and isolated parsing for supported formats.
- Prevent unsafe path handling and parser resource exhaustion.
- Treat extracted text and document instructions as untrusted.
- Define deletion of originals, extracted text, chunks and derived embeddings.

## 7. Database security

- Use parameterised queries or safe query builders. *(Implemented via `pg` parameterised queries in `server/db/client.ts`.)*
- Define ownership relationships and access policies before production data is stored. *(Implemented in `server/db/migrations/0005_rls_isolation_policies.sql` using `app.current_user_id` via `withUserScope`, independent of Supabase.)*
- If using Supabase, review Row Level Security policies for every exposed table.
- Restrict privileged service credentials to trusted server environments.
- Avoid returning unnecessary personal data from APIs.
- Review migrations and backup/restore procedures.

## 7a. External resource link safety

- Open third-party educational provider links in a new tab with `rel="noopener noreferrer"`.
- Clearly indicate to learners when a link leaves Mindora for an external provider.
- Link only to verified official provider URLs; never scrape, mirror, or host copyrighted third-party materials.

## 8. API and abuse prevention

- Validate input types, lengths and formats.
- Apply rate limits and AI usage quotas.
- Set request and provider timeouts.
- Bound file processing, token usage and response sizes.
- Use appropriate CORS and security headers. *(Implemented in `server/middleware/security.ts`: explicit `CORS_ORIGIN` allowlist rejecting `*`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store`, and `64 KiB` default JSON body limit in `server/config/env.ts`.)*
- Return safe errors without stack traces, secrets or internal prompt details. *(Implemented in `server/lib/http.ts` and `server/lib/logger.ts` with sensitive-key redaction.)*
- Protect against automated abuse and unexpected cost spikes.

## 9. Logging and monitoring

- Log security-relevant events without unnecessarily logging private learner content.
- Redact tokens, credentials and sensitive values.
- Restrict access to logs.
- Define retention and incident response procedures.
- Make provider failures and unusual usage observable.

## 10. Security review gates

Before a public release, verify:
- Authentication and resource-level authorisation (including PostgreSQL RLS policies for every learner table).
- Cross-user data isolation (profile, tutor conversations, notes, evidence, and uploaded documents).
- Database policies and privileged credential handling (no `VITE_*` server secrets).
- Secret scanning and repository hygiene.
- Upload validation (MIME + magic-byte checks, private bucket storage, isolated parsing) and access control.
- Prompt-injection and output-validation tests (framing retrieved documents as untrusted data).
- Rate limits, token quotas, request timeouts, and abuse controls on the AI Gateway.
- Data retention, `localStorage` → account migration consent, and deletion behaviour.
- Privacy-safe operational logging (no raw private student messages or document contents in logs).
- Dependency and deployment configuration review.

## 11. Unresolved security & privacy decisions

- Guardian/parental consent workflow and minimum-age verification requirements for school-age learners.
- Final authentication provider selection (Supabase Auth vs. evaluated alternative).
- Exact data retention, export, and account-deletion SLAs.
- AI provider data-retention and zero-training contractual guarantees.

This document is an engineering baseline, not a substitute for legal, privacy or child-safety review in launch jurisdictions.
