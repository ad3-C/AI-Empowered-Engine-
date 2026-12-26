import Link from 'next/link';

interface ProductCardProps {
  product: {
    id: string;
    title: string;
    basePrice: number;
    category: string;
    language: string;
    qualityScore: number;
    wordCount: number;
    coverImage?: string | null;
    seller: { name: string };
  };
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/marketplace/${product.id}`}>
      <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all cursor-pointer">
        <div
          className="h-48 bg-cover bg-center flex items-center justify-center text-6xl text-white relative"
          style={{
            backgroundImage: product.coverImage
              ? `url(${product.coverImage})`
              : 'linear-gradient(135deg, #0ea5e9, #6366f1)',
          }}
        >
          📚
          <div className="absolute top-2 right-2 bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-bold">
            ✅ Verified
          </div>
          <div className="absolute bottom-2 right-2 bg-amber-500 text-white px-2 py-1 rounded-full text-xs font-bold">
            ⭐ {product.qualityScore}/100
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-bold text-gray-800 mb-1 line-clamp-2">{product.title}</h3>
          <p className="text-xs text-gray-500 mb-2">by {product.seller.name}</p>
          <div className="flex gap-2 text-xs text-gray-500 mb-3">
            <span>📝 {product.wordCount.toLocaleString()} words</span>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-amber-500">₹{product.basePrice}</div>
            <button className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded-lg text-sm font-bold">
              View
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
