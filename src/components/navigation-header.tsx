import Link from 'next/link';

export function NavigationHeader() {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-amber-500">
          🌊 AURELIA
        </Link>
        <nav className="flex gap-2 items-center flex-wrap">
          <Link href="/" className="px-4 py-2 rounded-full hover:bg-gray-100 font-semibold text-sm">Home</Link>
          <Link href="/marketplace" className="px-4 py-2 rounded-full hover:bg-gray-100 font-semibold text-sm">🛒 Market</Link>
          <Link href="/evidence-review" className="px-4 py-2 rounded-full hover:bg-gray-100 font-semibold text-sm">🔎 Evidence</Link>
          <Link href="/dashboard" className="px-4 py-2 rounded-full hover:bg-gray-100 font-semibold text-sm">📊 Dashboard</Link>
          <Link href="/dashboard" className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-full font-semibold text-sm">
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}
