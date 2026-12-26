import { database } from '@/lib/database-client';
import { NavigationHeader } from '@/components/navigation-header';
import { ProductCard } from '@/components/product-card';

export const metadata = {
  title: 'Marketplace | AURELIA AI',
  description: 'Browse AI-generated content across multiple languages and categories.',
};

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; language?: string; search?: string }>;
}) {
  const filters = await searchParams;
  const products = await database.product.findMany({
    where: {
      status: 'ACTIVE',
      ...(filters.category && { category: filters.category }),
      ...(filters.language && { language: filters.language }),
      ...(filters.search && {
        title: { contains: filters.search, mode: 'insensitive' },
      }),
    },
    include: { seller: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <main className="min-h-screen bg-gray-50">
      <NavigationHeader />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <h1 className="text-4xl font-bold mb-8 text-gray-800">🛒 Marketplace</h1>
        
        <form className="bg-white p-4 rounded-xl shadow mb-6 flex gap-3 flex-wrap">
          <input
            type="text"
            name="search"
            defaultValue={filters.search}
            placeholder="🔍 Search..."
            className="flex-1 min-w-[200px] p-3 border border-gray-300 rounded-lg"
          />
          <select name="category" defaultValue={filters.category} className="p-3 border border-gray-300 rounded-lg">
            <option value="">All Categories</option>
            <option value="business">Business</option>
            <option value="technology">Technology</option>
            <option value="health">Health</option>
            <option value="education">Education</option>
            <option value="research">Research</option>
          </select>
          <button type="submit" className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3 rounded-lg">
            Search
          </button>
        </form>

        {products.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <div className="text-6xl mb-4">🔍</div>
            <p>No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
