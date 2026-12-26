import Razorpay from 'razorpay';

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error('Razorpay credentials are not configured');
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export const razorpayGateway = {
  async createOrder(amount: number, currency: string = 'INR', receipt: string) {
    try {
      const order = await getRazorpayClient().orders.create({
        amount: Math.round(amount * 100), // Convert to paise
        currency,
        receipt,
        payment_capture: true,
      });
      return { success: true as const, order };
    } catch (error) {
      console.error('Razorpay Order Creation Error:', error);
      return { success: false as const, error: 'Failed to create order' };
    }
  },

  async verifyPayment(paymentId: string, orderId: string, signature: string) {
    try {
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret) {
        throw new Error('Razorpay credentials are not configured');
      }

      const crypto = require('crypto');
      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');

      if (generatedSignature === signature) {
        const payment = await getRazorpayClient().payments.fetch(paymentId);
        return { success: true as const, payment };
      }
      return { success: false as const, error: 'Invalid signature' };
    } catch (error) {
      console.error('Razorpay Verification Error:', error);
      return { success: false as const, error: 'Verification failed' };
    }
  },

  async refundPayment(paymentId: string, amount?: number) {
    try {
      const refund = await getRazorpayClient().payments.refund(paymentId, {
        amount: amount ? Math.round(amount * 100) : undefined,
      });
      return { success: true, refund };
    } catch (error) {
      console.error('Razorpay Refund Error:', error);
      return { success: false, error: 'Refund failed' };
    }
  },
};
