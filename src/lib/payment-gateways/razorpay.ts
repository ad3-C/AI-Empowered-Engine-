import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export const razorpayGateway = {
  async createOrder(amount: number, currency: string = 'INR', receipt: string) {
    try {
      const order = await razorpay.orders.create({
        amount: Math.round(amount * 100), // Convert to paise
        currency,
        receipt,
        payment_capture: 1, // Auto-capture
      });
      return { success: true, order };
    } catch (error) {
      console.error('Razorpay Order Creation Error:', error);
      return { success: false, error: 'Failed to create order' };
    }
  },

  async verifyPayment(paymentId: string, orderId: string, signature: string) {
    try {
      const crypto = require('crypto');
      const generatedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      if (generatedSignature === signature) {
        const payment = await razorpay.payments.fetch(paymentId);
        return { success: true, payment };
      }
      return { success: false, error: 'Invalid signature' };
    } catch (error) {
      console.error('Razorpay Verification Error:', error);
      return { success: false, error: 'Verification failed' };
    }
  },

  async refundPayment(paymentId: string, amount?: number) {
    try {
      const refund = await razorpay.payments.refund(paymentId, {
        amount: amount ? Math.round(amount * 100) : undefined,
      });
      return { success: true, refund };
    } catch (error) {
      console.error('Razorpay Refund Error:', error);
      return { success: false, error: 'Refund failed' };
    }
  },
};
