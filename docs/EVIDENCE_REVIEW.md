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

## Existing generation code is not production-ready

The existing `/api/ai-generate` implementation is a simulation that creates
random quality scores and fabricated DOI-shaped identifiers. Do not use it to
publish, sell, or describe content as researched or DOI-registered. Replace it
with a clearly disabled response before making the app public, then implement
real provider, retrieval, provenance, and approval flows from the roadmap.
