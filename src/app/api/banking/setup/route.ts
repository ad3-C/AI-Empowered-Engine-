import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { z } from 'zod';

const bankAccountSchema = z.object({
  userId: z.string(),
  accountHolder: z.string().min(2),
  accountNumber: z.string().min(9).max(18),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/),
  bankName: z.string().min(2),
  branchName: z.string().optional(),
  upiId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = bankAccountSchema.parse(body);

    // Check if user already has bank account
    const existing = await database.bankAccount.findUnique({
      where: { userId: validated.userId },
    });

    if (existing) {
      // Update existing
      const updated = await database.bankAccount.update({
        where: { userId: validated.userId },
        data: {
          accountHolder: validated.accountHolder,
          accountNumber: validated.accountNumber,
          ifscCode: validated.ifscCode,
          bankName: validated.bankName,
          branchName: validated.branchName,
          upiId: validated.upiId,
          isVerified: false, // Reset verification
        },
      });
      return NextResponse.json({ success: true, bankAccount: updated });
    }

    // Create new
    const bankAccount = await database.bankAccount.create({
      data: {
        userId: validated.userId,
        accountHolder: validated.accountHolder,
        accountNumber: validated.accountNumber,
        ifscCode: validated.ifscCode,
        bankName: validated.bankName,
        branchName: validated.branchName,
        upiId: validated.upiId,
        isVerified: false,
      },
    });

    return NextResponse.json({ success: true, bankAccount });
  } catch (error) {
    console.error('Bank Account Setup Error:', error);
    return NextResponse.json({ error: 'Setup failed' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId');
  if (!userId) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

  const bankAccount = await database.bankAccount.findUnique({
    where: { userId },
  });

  if (!bankAccount) {
    return NextResponse.json({ bankAccount: null });
  }

  // Mask account number for security
  const maskedAccount = {
    ...bankAccount,
    accountNumber: '****' + bankAccount.accountNumber.slice(-4),
  };

  return NextResponse.json({ bankAccount: maskedAccount });
}
