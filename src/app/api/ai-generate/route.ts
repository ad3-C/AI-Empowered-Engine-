import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json(
    {
      error:
        'AI generation is not enabled. This app has no configured provider, evidence retrieval, citation verification, or human-approval workflow.',
    },
    {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}
