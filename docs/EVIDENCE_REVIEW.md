# Evidence review page

Visit `/evidence-review` to check one or more claim/source records. The page
submits claim and source metadata to the server; the server does not persist the
submitted text or fetch the source URL.

The review checks whether a source has a title, an HTTPS URL, a non-empty excerpt,
and (if provided) a DOI with a syntactically plausible format. It reports one of:

- `no-evidence-attached`
- `incomplete-source-metadata`
- `evidence-attached-needs-human-review`

The server also asks DOI.org to resolve syntactically plausible DOI values. It
does not retrieve a source website, establish source credibility, register a DOI,
prove that an excerpt supports the claim, or detect plagiarism. Resolution is a
metadata check, not proof of claim support or source quality. Human review is
always required.
Avoid entering personal or confidential material.

## AI generation status

`POST /api/ai-generate` now returns HTTP 503 and does not generate or save
content, quality scores, or DOI-shaped identifiers. This prevents the former
simulation behavior from producing saleable records. Real provider integration,
evidence retrieval, provenance, DOI registration, and human approval must be
implemented and verified before public or commercial use.
