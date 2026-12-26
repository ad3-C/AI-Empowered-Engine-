import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  const type = req.nextUrl.searchParams.get('type'); // 'payments', 'withdrawals', 'all'

  if (!userId) {
    return NextResponse.json({ error: 'User ID required' }, { status: 400 });
  }

  try {
    let payments: Awaited<ReturnType<typeof database.payment.findMany>> = [];
    let withdrawals: Awaited<ReturnType<typeof database.withdrawal.findMany>> = [];

    if (type === 'payments' || type === 'all') {
      payments = await database.payment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    }

    if (type === 'withdrawals' || type === 'all') {
      withdrawals = await database.withdrawal.findMany({
        where: { userId },
        include: {
          bankAccount: {
            select: {
              bankName: true,
              accountNumber: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
    }

    return NextResponse.json({
      success: true,
      payments,
      withdrawals,
    });
  } catch (error) {
    console.error('Transaction History Error:', error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}
