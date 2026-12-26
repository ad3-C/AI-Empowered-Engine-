import { z } from 'zod';

const sourceSchema = z.object({
  title: z.string().max(300).optional(),
  url: z.string().max(2048).optional(),
  doi: z.string().max(500).optional(),
  excerpt: z.string().max(4000).optional(),
});

export const evidenceReviewSchema = z.object({
  claims: z
    .array(
      z.object({
        text: z.string().trim().min(1).max(1000),
        sources: z.array(sourceSchema).max(10),
      })
    )
    .min(1)
    .max(50),
});

export type EvidenceReviewInput = z.infer<typeof evidenceReviewSchema>;

export type ClaimReviewStatus =
  | 'no-evidence-attached'
  | 'incomplete-source-metadata'
  | 'evidence-attached-needs-human-review';

const doiPattern = /^10\.\d{4,9}\/\S+$/;

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.username === '' && url.password === '';
  } catch {
    return false;
  }
}

export function reviewEvidence(input: EvidenceReviewInput) {
  const claims = input.claims.map((claim) => {
    const issues: string[] = [];

    if (claim.sources.length === 0) {
      issues.push('No source was attached to this claim.');
    }

    for (const [index, source] of claim.sources.entries()) {
      const sourceLabel = `Source ${index + 1}`;
      if (!source.title?.trim()) issues.push(`${sourceLabel} is missing a title.`);
      if (!source.url || !isHttpsUrl(source.url)) {
        issues.push(`${sourceLabel} must have a valid HTTPS URL.`);
      }
      if (!source.excerpt?.trim()) {
        issues.push(`${sourceLabel} is missing an evidence excerpt.`);
      }
      if (source.doi && !doiPattern.test(source.doi)) {
        issues.push(`${sourceLabel} has an invalid DOI format.`);
      }
    }

    let status: ClaimReviewStatus;
    if (claim.sources.length === 0) {
      status = 'no-evidence-attached';
    } else if (issues.length > 0) {
      status = 'incomplete-source-metadata';
    } else {
      status = 'evidence-attached-needs-human-review';
    }

    return {
      claim: claim.text,
      status,
      issues,
      sources: claim.sources,
    };
  });

  return {
    claims,
    summary: {
      total: claims.length,
      withoutEvidence: claims.filter((claim) => claim.status === 'no-evidence-attached').length,
      incompleteSources: claims.filter((claim) => claim.status === 'incomplete-source-metadata')
        .length,
      requiringHumanReview: claims.filter(
        (claim) => claim.status === 'evidence-attached-needs-human-review'
      ).length,
    },
    checks: {
      sourceMetadataChecked: true,
      doiFormatCheckedOnly: true,
      doiResolutionVerified: false,
      claimEvidenceEntailmentChecked: false,
      plagiarismChecked: false,
      humanApprovalRequired: true,
    },
  };
}
