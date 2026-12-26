import { NextRequest, NextResponse } from 'next/server';
import { evidenceReviewSchema, reviewEvidence } from '@/lib/evidence-review';

const maxRequestBytes = 64 * 1024;

async function resolveDoi(doi: string): Promise<Record<string, unknown>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`https://doi.org/${encodeURIComponent(doi)}`, {
      headers: { Accept: 'application/vnd.citationstyles.csl+json' },
      signal: controller.signal,
      cache: 'no-store',
    });

    if (response.status === 404) {
      return { status: 'not-found', resolved: false };
    }
    if (!response.ok) {
      return { status: 'resolver-error', resolved: false, httpStatus: response.status };
    }

    const metadata: unknown = await response.json();
    if (!metadata || typeof metadata !== 'object') {
      return { status: 'invalid-resolver-response', resolved: false };
    }

    const record = metadata as Record<string, unknown>;
    return {
      status: 'resolved',
      resolved: true,
      title: typeof record.title === 'string' ? record.title : null,
      publisher: typeof record.publisher === 'string' ? record.publisher : null,
      type: typeof record.type === 'string' ? record.type : null,
    };
  } catch (error) {
    return {
      status: error instanceof Error && error.name === 'AbortError' ? 'timeout' : 'network-error',
      resolved: false,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  if (Buffer.byteLength(body, 'utf8') > maxRequestBytes) {
    return NextResponse.json({ error: 'Request body exceeds 64 KB.' }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const parsed = evidenceReviewSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid evidence review input.', details: parsed.error.issues },
      { status: 400 }
    );
  }

  const review = reviewEvidence(parsed.data);
  const doiChecks = await Promise.all(
    review.claims.flatMap((claim) =>
      claim.sources
        .map((source) => source.doi)
        .filter((doi): doi is string => typeof doi === 'string')
        .map(async (doi) => ({ doi, result: await resolveDoi(doi) }))
    )
  );

  return NextResponse.json(
    {
      ...review,
      checks: {
        ...review.checks,
        doiResolutionRequested: true,
        doiResolutionVerified: doiChecks.some((check) => check.result.resolved),
      },
      doiChecks,
    },
    {
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
