import { NavigationHeader } from '@/components/navigation-header';
import { AIContentEditor } from '@/components/ai-content-editor';

export const metadata = {
  title: 'Dashboard | AURELIA AI',
  description: 'Generate AI content and manage your products.',
};

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <NavigationHeader />
      <div className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-4xl font-bold mb-8 text-gray-800">📊 Dashboard</h1>
        <AIContentEditor />
      </div>
    </main>
  );
}
