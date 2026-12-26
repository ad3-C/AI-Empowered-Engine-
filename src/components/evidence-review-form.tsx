'use client';

import { FormEvent, useState } from 'react';
import { evidenceReviewSchema, reviewEvidence } from '@/lib/evidence-review';

type ReviewResult = ReturnType<typeof reviewEvidence>;

const statusLabels: Record<ReviewResult['claims'][number]['status'], string> = {
  'no-evidence-attached': 'No evidence attached',
  'incomplete-source-metadata': 'Source details need attention',
  'evidence-attached-needs-human-review': 'Evidence attached; human review required',
};

export function EvidenceReviewForm() {
  const [claim, setClaim] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [doi, setDoi] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [error, setError] = useState('');
  const [isResolving, setIsResolving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setResult(null);
    setIsResolving(true);

    const sourceProvided = Boolean(
      sourceTitle.trim() || sourceUrl.trim() || doi.trim() || excerpt.trim()
    );
    const parsed = evidenceReviewSchema.safeParse({
      claims: [
        {
          text: claim,
          sources: sourceProvided
            ? [{ title: sourceTitle, url: sourceUrl, doi: doi || undefined, excerpt }]
            : [],
        },
      ],
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check the claim and source details.');
      return;
    }

    try {
      const response = await fetch('/api/evidence/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? 'Evidence review could not be completed.');
        return;
      }
      setResult(data as ReviewResult);
    } catch {
      setError('Could not reach the evidence review service. Please try again.');
    } finally {
      setIsResolving(false);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-8 shadow-lg">
      <h1 className="mb-2 text-2xl font-bold text-gray-800">Evidence-first claim review</h1>
      <p className="mb-6 text-sm text-gray-600">
        This form sends only the claim and source metadata you enter to this server for formatting
        and DOI resolution checks. It does not verify source credibility, whether a source supports
        the claim, or detect plagiarism. Human review is required before publication.
      </p>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="claim" className="mb-2 block text-sm font-semibold text-gray-700">
            One factual claim
          </label>
          <textarea
            id="claim"
            value={claim}
            onChange={(event) => setClaim(event.target.value)}
            maxLength={1000}
            required
            rows={3}
            className="w-full rounded-lg border border-gray-300 p-3"
            placeholder="Write one claim. Avoid sensitive personal information."
          />
        </div>

        <fieldset className="space-y-4 rounded-lg border border-gray-200 p-4">
          <legend className="px-2 font-semibold text-gray-700">Source details (optional)</legend>
          <div>
            <label htmlFor="source-title" className="mb-1 block text-sm text-gray-700">
              Source title
            </label>
            <input
              id="source-title"
              value={sourceTitle}
              onChange={(event) => setSourceTitle(event.target.value)}
              maxLength={300}
              className="w-full rounded-lg border border-gray-300 p-3"
            />
          </div>
          <div>
            <label htmlFor="source-url" className="mb-1 block text-sm text-gray-700">
              HTTPS source URL
            </label>
            <input
              id="source-url"
              type="url"
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              maxLength={2048}
              className="w-full rounded-lg border border-gray-300 p-3"
              placeholder="https://..."
            />
          </div>
          <div>
            <label htmlFor="source-doi" className="mb-1 block text-sm text-gray-700">
              DOI, if available
            </label>
            <input
              id="source-doi"
              value={doi}
              onChange={(event) => setDoi(event.target.value)}
              maxLength={500}
              className="w-full rounded-lg border border-gray-300 p-3"
              placeholder="10.xxxx/..."
            />
          </div>
          <div>
            <label htmlFor="source-excerpt" className="mb-1 block text-sm text-gray-700">
              Relevant source excerpt
            </label>
            <textarea
              id="source-excerpt"
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              maxLength={4000}
              rows={4}
              className="w-full rounded-lg border border-gray-300 p-3"
              placeholder="Paste an excerpt you are permitted to use."
            />
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={isResolving}
          className="w-full rounded-lg bg-indigo-600 px-6 py-4 font-bold text-white transition-colors hover:bg-indigo-700"
        >
          {isResolving ? 'Checking source details…' : 'Review evidence metadata'}
        </button>
      </form>

      <div role="status" aria-live="polite" className="mt-4 text-sm">
        {error && <p className="text-red-700">{error}</p>}
        {result && (
          <div className="space-y-3 rounded-lg bg-indigo-50 p-4 text-gray-800">
            <h2 className="font-bold">Result: {statusLabels[result.claims[0].status]}</h2>
            <ul className="list-inside list-disc">
              {result.claims[0].issues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
            <p>
              DOI format checked: yes; DOI resolution, claim support, and plagiarism: not checked.
            </p>
            <p className="font-semibold">Human review is required before publication.</p>
          </div>
        )}
      </div>
    </section>
  );
}
