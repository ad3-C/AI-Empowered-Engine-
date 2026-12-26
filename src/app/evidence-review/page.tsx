import { EvidenceReviewForm } from '@/components/evidence-review-form';

export const metadata = {
  title: 'Evidence Review | AURELIA',
  description:
    'Attach source details to claims and identify missing citation metadata before human review.',
  robots: { index: false, follow: false },
};

export default function EvidenceReviewPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-3xl">
        <EvidenceReviewForm />
      </div>
    </main>
  );
}
