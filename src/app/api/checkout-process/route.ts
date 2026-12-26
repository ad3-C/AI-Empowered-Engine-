import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { checkoutSchema } from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = checkoutSchema.parse(body);

    // Atomic transaction for revenue splitting
    const order = await database.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: validated.productId } });
      if (!product) throw new Error('Product not found');

      const totalAmount = product.basePrice * validated.quantity;
      const platformFee = totalAmount * 0.20;
      const sellerAmount = totalAmount * 0.70;

      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber: `ORD-${Date.now()}`,
          userId: validated.userId,
          productId: validated.productId,
          quantity: validated.quantity,
          totalAmount,
          platformFee,
          sellerAmount,
          status: 'PAID',
        },
      });

      // Update product stats
      await tx.product.update({
        where: { id: validated.productId },
        data: {
          salesCount: { increment: validated.quantity },
          totalRevenue: { increment: totalAmount },
        },
      });

      // Instant payout to seller
      await tx.user.update({
        where: { id: product.sellerId },
        data: {
          balance: { increment: sellerAmount },
          totalEarnings: { increment: sellerAmount },
        },
      });

      // Update buyer spending
      await tx.user.update({
        where: { id: validated.userId },
        data: { totalSpent: { increment: totalAmount } },
      });

      return newOrder;
    });

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Checkout Error:', error);
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 });
  }
}
