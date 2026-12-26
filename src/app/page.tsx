import Link from 'next/link';
import { NavigationHeader } from '@/components/navigation-header';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <NavigationHeader />
      
      <section className="bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-700 text-white py-20 px-6 text-center">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">🌊 AURELIA Content Workspace</h1>
        <p className="text-xl mb-8 opacity-95">Evidence review • Human judgment • Inclusive publishing</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/dashboard" className="bg-amber-500 hover:bg-amber-600 px-8 py-3 rounded-full font-bold transition-all">
            🧬 Open Dashboard
          </Link>
          <Link href="/marketplace" className="bg-white text-indigo-600 hover:bg-gray-100 px-8 py-3 rounded-full font-bold transition-all">
            🛒 Browse Market
          </Link>
          <Link href="/evidence-review" className="bg-white/15 hover:bg-white/25 px-8 py-3 rounded-full font-bold transition-all">
            🔎 Review Evidence
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">💰 User Tier Pricing</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <PricingCard tier="👤 General" percentage="20%" price="₹18,000" trial="₹1,800" featured={false} />
          <PricingCard tier="🔬 Researcher" percentage="15%" price="₹15,000" trial="₹1,500" featured={true} />
          <PricingCard tier="🎓 Student" percentage="10%" price="₹8,000" trial="₹800" featured={false} />
        </div>
      </section>
    </main>
  );
}

function PricingCard({ tier, percentage, price, trial, featured }: any) {
  return (
    <div className={`bg-white p-8 rounded-2xl shadow-lg border-2 transition-all hover:-translate-y-2 ${featured ? 'border-emerald-500 bg-gradient-to-br from-emerald-50 to-green-100' : 'border-transparent hover:border-amber-400'}`}>
      <div className="text-sm text-gray-500 uppercase tracking-wider mb-2">{tier}</div>
      <div className="text-4xl font-bold text-amber-500 mb-4">{percentage}<span className="text-sm text-gray-500"> of tag</span></div>
      <ul className="text-left space-y-2 mb-6">
        <li className="text-sm">✓ Half-yearly: {price}</li>
        <li className="text-sm">✓ 1-month trial: {trial}</li>
        <li className="text-sm">✓ All formats access</li>
      </ul>
      <Link href="/dashboard" className="block text-center bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-lg transition-all">
        Get Started
      </Link>
    </div>
  );
}
