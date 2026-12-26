import { database } from '@/lib/database-client';
import { generateProductMetadata } from '@/lib/seo-metadata';
import { notFound } from 'next/navigation';
import { NavigationHeader } from '@/components/navigation-header';

type ProductPageProps = { params: Promise<{ productId: string }> };

export async function generateMetadata({ params }: ProductPageProps) {
  const { productId } = await params;
  const product = await database.product.findUnique({
    where: { id: productId },
    include: { seller: { select: { name: true } } },
  });
  
  if (!product) return {};
  return generateProductMetadata(product);
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { productId } = await params;
  const product = await database.product.findUnique({
    where: { id: productId },
    include: { seller: { select: { name: true } } },
  });

  if (!product) notFound();

  return (
    <main className="min-h-screen bg-gray-50">
      <NavigationHeader />
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {product.coverImage && (
            <div
              className="h-64 bg-cover bg-center flex items-center justify-center text-white text-8xl"
              style={{ backgroundImage: `url(${product.coverImage})` }}
            >
              📚
            </div>
          )}
          <div className="p-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.title}</h1>
            <p className="text-gray-600 mb-4">
              by {product.seller.name} • {product.category} • {product.language}
            </p>
            <div className="flex items-center gap-4 mb-6">
              <div className="text-4xl font-bold text-amber-500">₹{product.basePrice.toLocaleString()}</div>
              <div className="text-yellow-500">⭐ {(product.qualityScore / 20).toFixed(1)}</div>
              {product.aiGenerated && (
                <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
                  🧬 AI Generated
                </span>
              )}
            </div>
            <p className="text-gray-700 leading-relaxed mb-6">{product.description}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatBox label="Quality" value={`${product.qualityScore}/100`} />
              <StatBox label="Words" value={product.wordCount.toLocaleString()} />
              <StatBox label="Sales" value={product.salesCount.toString()} />
              <StatBox label="DOI" value={product.doi ? '✓' : 'N/A'} />
            </div>
            <button className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 rounded-lg transition-all">
              🛒 Add to Cart
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg text-center">
      <div className="text-xs text-gray-500 uppercase">{label}</div>
      <div className="text-xl font-bold text-gray-800 mt-1">{value}</div>
    </div>
  );
}
