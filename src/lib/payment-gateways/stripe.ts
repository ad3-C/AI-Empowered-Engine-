import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export const stripeGateway = {
  async createPaymentIntent(amount: number, currency: string = 'usd', metadata: any = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        automatic_payment_methods: { enabled: true },
      });
      return { success: true, clientSecret: paymentIntent.client_secret };
    } catch (error) {
      console.error('Stripe Payment Intent Error:', error);
      return { success: false, error: 'Failed to create payment intent' };
    }
  },

  async verifyPayment(paymentIntentId: string) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (paymentIntent.status === 'succeeded') {
        return { success: true, payment: paymentIntent };
      }
      return { success: false, error: `Payment status: ${paymentIntent.status}` };
    } catch (error) {
      console.error('Stripe Verification Error:', error);
      return { success: false, error: 'Verification failed' };
    }
  },

  async createRefund(paymentIntentId: string, amount?: number) {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
      });
      return { success: true, refund };
    } catch (error) {
      console.error('Stripe Refund Error:', error);
      return { success: false, error: 'Refund failed' };
    }
  },
};
