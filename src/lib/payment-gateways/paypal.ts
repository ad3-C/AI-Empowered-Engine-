import fetch from 'node-fetch';

const PAYPAL_BASE_URL = process.env.PAYPAL_ENV === 'live' 
  ? 'https://api-m.paypal.com' 
  : 'https://api-m.sandbox.paypal.com';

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
  const data = await response.json();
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
      const order = await response.json();
      return { success: true, order };
    } catch (error) {
      console.error('PayPal Order Creation Error:', error);
      return { success: false, error: 'Failed to create order' };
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
      const capture = await response.json();
      if (capture.status === 'COMPLETED') {
        return { success: true, capture };
      }
      return { success: false, error: `Capture status: ${capture.status}` };
    } catch (error) {
      console.error('PayPal Capture Error:', error);
      return { success: false, error: 'Capture failed' };
    }
  },
};
