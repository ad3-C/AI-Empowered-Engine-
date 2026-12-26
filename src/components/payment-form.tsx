'use client';
import { useState } from 'react';

interface PaymentFormProps {
  amount: number;
  orderId: string;
  userId: string;
  onSuccess: () => void;
}

export function PaymentForm({ amount, orderId, userId, onSuccess }: PaymentFormProps) {
  const [gateway, setGateway] = useState<'RAZORPAY' | 'STRIPE' | 'PAYPAL'>('RAZORPAY');
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // Create payment
      const createRes = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          amount,
          currency: 'INR',
          gateway,
          orderId,
        }),
      });

      const createData = await createRes.json();

      if (!createData.success) {
        alert(createData.error);
        setIsProcessing(false);
        return;
      }

      // Open payment gateway (simplified - in production use SDK)
      if (gateway === 'RAZORPAY') {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: amount * 100,
          currency: 'INR',
          order_id: createData.gatewayData.id,
          handler: async (response: any) => {
            // Verify payment
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                gateway: 'RAZORPAY',
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              onSuccess();
            } else {
              alert('Payment verification failed');
            }
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }

      // Similar logic for STRIPE and PAYPAL
    } catch (error) {
      console.error('Payment Error:', error);
      alert('Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg">
      <h3 className="text-xl font-bold mb-4">💳 Payment</h3>
      <div className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="text-sm text-gray-600">Amount</div>
          <div className="text-3xl font-bold text-amber-600">₹{amount.toLocaleString()}</div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Payment Gateway</label>
          <select
            value={gateway}
            onChange={(e) => setGateway(e.target.value as any)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="RAZORPAY">Razorpay (India)</option>
            <option value="STRIPE">Stripe (International)</option>
            <option value="PAYPAL">PayPal (Global)</option>
          </select>
        </div>

        <button
          onClick={handlePayment}
          disabled={isProcessing}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-4 rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
        >
          {isProcessing ? '⏳ Processing...' : '💳 Pay Now'}
        </button>
      </div>
    </div>
  );
}
