import fetch from 'node-fetch';
import { z } from 'zod';

const PAYPAL_BASE_URL = process.env.PAYPAL_ENV === 'live' 
  ? 'https://api-m.paypal.com' 
  : 'https://api-m.sandbox.paypal.com';

const accessTokenSchema = z.object({ access_token: z.string() });
const orderSchema = z.object({ id: z.string() }).passthrough();
const captureSchema = z.object({ status: z.string() }).passthrough();

async function getPayPalAccessToken() {
  const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_SECRET}`).toString('base64');
  const response = await fetch(`${PAYPAL_BASE_URL}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  const data = accessTokenSchema.parse(await response.json());
  return data.access_token;
}

export const paypalGateway = {
  async createOrder(amount: number, currency: string = 'USD', description: string) {
    try {
      const accessToken = await getPayPalAccessToken();
      const response = await fetch(`${PAYPAL_BASE_URL}/v2/checkout/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent: 'CAPTURE',
          purchase_units: [{
            amount: {
              currency_code: currency,
              value: amount.toFixed(2),
            },
            description,
          }],
        }),
      });
      const order = orderSchema.parse(await response.json());
      return { success: true as const, order };
    } catch (error) {
      console.error('PayPal Order Creation Error:', error);
      return { success: false as const, error: 'Failed to create order' };
    }
  },

  async capturePayment(orderId: string) {
    try {
      const accessToken = await getPayPalAccessToken();
      const response = await fetch(`${PAYPAL_BASE_URL}/v2/checkout/orders/${orderId}/capture`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });
      const capture = captureSchema.parse(await response.json());
      if (capture.status === 'COMPLETED') {
        return { success: true as const, capture };
      }
      return { success: false as const, error: `Capture status: ${capture.status}` };
    } catch (error) {
      console.error('PayPal Capture Error:', error);
      return { success: false as const, error: 'Capture failed' };
    }
  },
};
