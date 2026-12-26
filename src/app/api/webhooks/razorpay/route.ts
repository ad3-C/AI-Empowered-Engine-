import { NextRequest, NextResponse } from 'next/server';
import { database } from '@/lib/database-client';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get('x-razorpay-signature');
    const body = await req.text();

    // Verify webhook signature
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
      .update(body)
      .digest('hex');

    if (signature !== expectedSignature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }

    const event = JSON.parse(body);

    // Handle different events
    switch (event.event) {
      case 'payment.captured':
        const payment = event.payload.payment.entity;
        await database.payment.update({
          where: { paymentId: payment.order_id },
          data: {
            status: 'SUCCESS',
            gatewayResponse: payment,
          },
        });
        break;

      case 'payment.failed':
        const failedPayment = event.payload.payment.entity;
        await database.payment.update({
          where: { paymentId: failedPayment.order_id },
          data: {
            status: 'FAILED',
            failureReason: failedPayment.error_description,
          },
        });
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Razorpay Webhook Error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
