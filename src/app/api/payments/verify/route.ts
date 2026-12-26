import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { razorpayGateway } from '@/lib/payment-gateways/razorpay';
import { stripeGateway } from '@/lib/payment-gateways/stripe';
import { paypalGateway } from '@/lib/payment-gateways/paypal';
import { toPrismaJsonObject } from '@/lib/prisma-json';
import { z } from 'zod';

const verifySchema = z.object({
  paymentId: z.string(),
  orderId: z.string(),
  signature: z.string().optional(), // For Razorpay
  gateway: z.enum(['RAZORPAY', 'STRIPE', 'PAYPAL']),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = verifySchema.parse(body);

    let verificationResult;

    switch (validated.gateway) {
      case 'RAZORPAY':
        if (!validated.signature) {
          return NextResponse.json({ error: 'Signature required' }, { status: 400 });
        }
        verificationResult = await razorpayGateway.verifyPayment(
          validated.paymentId,
          validated.orderId,
          validated.signature
        );
        break;

      case 'STRIPE':
        verificationResult = await stripeGateway.verifyPayment(validated.paymentId);
        break;

      case 'PAYPAL':
        verificationResult = await paypalGateway.capturePayment(validated.paymentId);
        break;
    }

    if (!verificationResult.success) {
      await database.payment.update({
        where: { paymentId: validated.paymentId },
        data: { 
          status: 'FAILED',
          failureReason: verificationResult.error 
        },
      });
      return NextResponse.json({ error: verificationResult.error }, { status: 400 });
    }

    // Update payment status
    const payment = await database.payment.update({
      where: { paymentId: validated.paymentId },
      data: { 
        status: 'SUCCESS',
        gatewayResponse: toPrismaJsonObject(
          'payment' in verificationResult
            ? verificationResult.payment
            : verificationResult.capture
        ),
      },
    });

    // Update order status if linked
    const order = await database.order.findUnique({
      where: { orderNumber: validated.orderId },
      include: { product: { select: { sellerId: true } } },
    });

    if (order) {
      await database.order.update({
        where: { id: order.id },
        data: { status: 'PAID' },
      });

      // Update product stats
      await database.product.update({
        where: { id: order.productId },
        data: {
          salesCount: { increment: order.quantity },
          totalRevenue: { increment: order.totalAmount },
        },
      });

      // Credit seller
      await database.user.update({
        where: { id: order.product.sellerId },
        data: {
          balance: { increment: order.sellerAmount },
          totalEarnings: { increment: order.sellerAmount },
        },
      });
    }

    return NextResponse.json({ success: true, payment });
  } catch (error) {
    console.error('Payment Verification Error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
