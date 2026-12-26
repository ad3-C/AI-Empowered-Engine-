import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  if (!userId) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

  const user = await database.user.findUnique({
    where: { id: userId },
    include: {
      products: { orderBy: { createdAt: 'desc' }, take: 10 },
      orders: { orderBy: { createdAt: 'desc' }, take: 10 },
      subscription: true,
      notifications: { orderBy: { createdAt: 'desc' }, take: 20 },
    },
  });

  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  return NextResponse.json({ user });
}
