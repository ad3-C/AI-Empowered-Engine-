import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { bankTransferGateway } from '@/lib/payment-gateways/bank-transfer';
import { z } from 'zod';

const withdrawalSchema = z.object({
  userId: z.string(),
  amount: z.number().min(100), // Minimum ₹100
  bankAccountId: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = withdrawalSchema.parse(body);

    // Check user balance
    const user = await database.user.findUnique({
      where: { id: validated.userId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.balance < validated.amount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    // Check bank account
    const bankAccount = await database.bankAccount.findUnique({
      where: { id: validated.bankAccountId },
    });

    if (!bankAccount || !bankAccount.isVerified) {
      return NextResponse.json({ error: 'Bank account not verified' }, { status: 400 });
    }

    // Deduct balance
    await database.user.update({
      where: { id: validated.userId },
      data: { balance: { decrement: validated.amount } },
    });

    // Initiate withdrawal
    const withdrawal = await bankTransferGateway.initiateWithdrawal(
      validated.userId,
      validated.amount,
      validated.bankAccountId
    );

    if (!withdrawal.success) {
      // Refund balance
      await database.user.update({
        where: { id: validated.userId },
        data: { balance: { increment: validated.amount } },
      });
      return NextResponse.json({ error: withdrawal.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, withdrawal: withdrawal.withdrawal });
  } catch (error) {
    console.error('Withdrawal Request Error:', error);
    return NextResponse.json({ error: 'Withdrawal failed' }, { status: 500 });
  }
}
