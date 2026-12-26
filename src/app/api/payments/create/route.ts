import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import { razorpayGateway } from '@/lib/payment-gateways/razorpay';
import { stripeGateway } from '@/lib/payment-gateways/stripe';
import { paypalGateway } from '@/lib/payment-gateways/paypal';
import { toPrismaJsonObject } from '@/lib/prisma-json';
import { z } from 'zod';

const paymentSchema = z.object({
  userId: z.string(),
  amount: z.number().min(1),
  currency: z.string().default('INR'),
  gateway: z.enum(['RAZORPAY', 'STRIPE', 'PAYPAL']),
  orderId: z.string(),
  metadata: z.record(z.string(), z.string()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = paymentSchema.parse(body);

    let paymentResult: unknown;
    let gatewayOrderId: string;

    // Create payment based on gateway
    switch (validated.gateway) {
      case 'RAZORPAY':
        const razorpayOrder = await razorpayGateway.createOrder(
          validated.amount,
          validated.currency,
          validated.orderId
        );
        if (!razorpayOrder.success) {
          return NextResponse.json({ error: razorpayOrder.error }, { status: 400 });
        }
        paymentResult = razorpayOrder.order;
        gatewayOrderId = razorpayOrder.order.id;
        break;

      case 'STRIPE':
        const stripeIntent = await stripeGateway.createPaymentIntent(
          validated.amount,
          validated.currency.toLowerCase(),
          validated.metadata
        );
        if (!stripeIntent.success) {
          return NextResponse.json({ error: stripeIntent.error }, { status: 400 });
        }
        paymentResult = stripeIntent;
        gatewayOrderId = validated.orderId;
        break;

      case 'PAYPAL':
        const paypalOrder = await paypalGateway.createOrder(
          validated.amount,
          validated.currency,
          validated.metadata?.description || 'AURELIA Payment'
        );
        if (!paypalOrder.success) {
          return NextResponse.json({ error: paypalOrder.error }, { status: 400 });
        }
        paymentResult = paypalOrder.order;
        gatewayOrderId = paypalOrder.order.id;
        break;

      default:
        return NextResponse.json({ error: 'Invalid gateway' }, { status: 400 });
    }

    // Save payment record to database
    const payment = await database.payment.create({
      data: {
        paymentId: gatewayOrderId,
        orderId: validated.orderId,
        userId: validated.userId,
        amount: validated.amount,
        currency: validated.currency,
        gateway: validated.gateway,
        status: 'PENDING',
        gatewayResponse: toPrismaJsonObject(paymentResult),
      },
    });

    return NextResponse.json({ 
      success: true, 
      payment,
      gatewayData: paymentResult 
    });
  } catch (error) {
    console.error('Payment Creation Error:', error);
    return NextResponse.json({ error: 'Payment creation failed' }, { status: 500 });
  }
}
