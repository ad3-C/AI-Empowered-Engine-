# Implementation roadmap

Build one trustworthy vertical slice at a time. A milestone is complete only
when its acceptance checks are observable and repeatable; a demo is not evidence
of production readiness.

## Milestone 0 — Honest baseline

**Goal:** remove simulated behavior that looks real.

- Replace random quality scores and fabricated DOI identifiers.
- Mark generation, search, payment, and licensing integrations as unavailable
  until configured and tested against their real providers.
- Audit copy for unsupported claims such as "100% plagiarism-free."
- Reconcile the published creator/platform/operations split with actual ledger
  entries before accepting payments.

**Acceptance:** no user-visible output claims that a mock or unrun check was
completed; disabled integrations fail clearly and do not create saleable records.

## Milestone 1 — Evidence metadata review (implemented as a limited first slice)

**Goal:** identify whether user-supplied claim/source records are complete.

- Review one or more claims, source titles, HTTPS URLs, excerpts, and optional
  DOI syntax.
- Report no evidence, incomplete source metadata, or evidence attached and
  requiring human review.
- Bound input lengths and counts; do not persist input or fetch submitted URLs.

**Acceptance:** malformed inputs fail validation; valid inputs produce explicit
statuses; DOI resolution is reported separately from claim support; no result
describes a claim as supported or a DOI as registered; no content is published.

## Milestone 2 — DOI and source verification

**Goal:** check identifiers and preserve what the verification actually found.

- Integrate a DOI registration agency/resolver using documented rate limits and
  attribution requirements.
- Store provider, identifier, check timestamp, response status, normalized
  metadata, and verification errors; preserve original user input separately.
- Treat timeouts, rate limits, and missing records as "could not verify," not as
  proof that an identifier is false.
- Track source licensing and whether excerpts may be stored or redistributed.

**Acceptance:** tests cover valid, missing, malformed, not-found, timed-out, and
rate-limited identifiers; UI distinguishes syntax, resolution, and registration.

## Milestone 3 — Authenticated private drafts and approval

**Goal:** keep draft ownership and publication decisions with users.

- Add authentication and server-side authorization to every user-specific API.
- Persist versioned drafts with evidence links, provenance, provider/model/prompt
  versions, edits, and approval state.
- Add export, deletion, retention, consent, and audit-log policies.
- Keep secrets server-side; protect payment and banking details using provider
  tokens or suitable encryption and masking.

**Acceptance:** cross-user access tests fail closed; deletion/export is tested;
only an authorized owner can approve or publish a draft.

## Milestone 4 — Evaluated generation

**Goal:** suggest drafts from traceable evidence without inventing support.

- Select an AI provider and retrieval corpus only after privacy, licensing,
  safety, cost, and data-processing review.
- Require structured claim/evidence output; reject malformed output and attach
  source passages to each proposed claim.
- Keep unsupported material clearly marked; give users a way to challenge and
  correct it.
- Evaluate factual support, citation accuracy, harmful errors, language quality,
  and cultural coverage on documented, representative test sets with qualified
  human reviewers.

**Acceptance:** publish remains blocked when required evidence/review gates fail;
release metrics and known limitations are versioned and reviewable.

## Milestone 5 — Fair marketplace and learning loop

**Goal:** share value transparently and improve from user-approved feedback.

- Publish fee schedules, revenue calculations, refund rules, ranking criteria,
  appeals, and payout statements in plain language.
- Reconcile gross amount, taxes/fees, platform share, creator share, and
  operational allocation to the smallest currency unit.
- Collect optional feedback with clear consent; do not infer protected traits or
  silently reuse private drafts for training.
- Monitor disagreement, correction time, accessibility, and language-specific
  quality rather than optimizing only engagement or volume.

**Acceptance:** a sample sale reconciles exactly; creators can inspect and
dispute a payout; feedback use matches the stated consent and retention policy.

## Release gates

Before commercial launch, require: authenticated authorization tests, dependency
and secret scans, database restore rehearsal, payment-provider sandbox tests,
incident contacts, privacy/terms review for target jurisdictions, accessible
human review, observability without logging sensitive prompt content, and a
documented rollback procedure.
