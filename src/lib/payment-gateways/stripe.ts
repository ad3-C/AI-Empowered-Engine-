import Stripe from 'stripe';

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error('Stripe credentials are not configured');
  }

  return new Stripe(secretKey, { apiVersion: '2024-06-20' });
}

export const stripeGateway = {
  async createPaymentIntent(
    amount: number,
    currency: string = 'usd',
    metadata: Record<string, string> = {}
  ) {
    try {
      const stripe = getStripeClient();
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        automatic_payment_methods: { enabled: true },
      });
      return { success: true as const, clientSecret: paymentIntent.client_secret };
    } catch (error) {
      console.error('Stripe Payment Intent Error:', error);
      return { success: false as const, error: 'Failed to create payment intent' };
    }
  },

  async verifyPayment(paymentIntentId: string) {
    try {
      const stripe = getStripeClient();
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
      if (paymentIntent.status === 'succeeded') {
        return { success: true as const, payment: paymentIntent };
      }
      return { success: false as const, error: `Payment status: ${paymentIntent.status}` };
    } catch (error) {
      console.error('Stripe Verification Error:', error);
      return { success: false as const, error: 'Verification failed' };
    }
  },

  async createRefund(paymentIntentId: string, amount?: number) {
    try {
      const stripe = getStripeClient();
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined,
      });
      return { success: true as const, refund };
    } catch (error) {
      console.error('Stripe Refund Error:', error);
      return { success: false as const, error: 'Refund failed' };
    }
  },
};
