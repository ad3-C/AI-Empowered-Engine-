import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { cacheManager } from '@/lib/cache-manager';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const language = searchParams.get('language');
  const search = searchParams.get('search');

  const cacheKey = `marketplace:${category}:${language}:${search}`;
  const cached = await cacheManager.get<any[]>(cacheKey);
  if (cached) return NextResponse.json({ products: cached });

  const products = await database.product.findMany({
    where: {
      status: 'ACTIVE',
      ...(category && { category }),
      ...(language && { language }),
      ...(search && { title: { contains: search, mode: 'insensitive' } }),
    },
    include: { seller: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  await cacheManager.set(cacheKey, products, 300); // 5 min cache
  return NextResponse.json({ products });
}
