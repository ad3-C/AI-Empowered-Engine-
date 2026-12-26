import { Metadata } from 'next';

interface ProductData {
  title: string;
  description: string;
  basePrice: number;
  coverImage?: string;
  category: string;
  language: string;
  qualityScore: number;
  salesCount: number;
  seller: { name: string };
}

export function generateProductMetadata(product: ProductData, baseUrl: string): Metadata {
  const schemaData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description.substring(0, 200),
    brand: { '@type': 'Brand', name: 'AURELIA AI' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.basePrice,
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: product.seller.name },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: Math.min(5, product.qualityScore / 20).toFixed(1),
      reviewCount: product.salesCount,
    },
  };

  return {
    title: `${product.title} | AI-Generated ${product.category} - AURELIA`,
    description: product.description.substring(0, 160),
    openGraph: {
      title: product.title,
      description: product.description.substring(0, 160),
      images: product.coverImage ? [{ url: product.coverImage, width: 400, height: 600 }] : [],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.title,
      description: product.description.substring(0, 160),
    },
    other: {
      'application/ld+json': JSON.stringify(schemaData),
    },
  };
}
