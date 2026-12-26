'use client';
import { useState } from 'react';

interface BankAccountFormProps {
  userId: string;
  onSuccess: () => void;
}

export function BankAccountForm({ userId, onSuccess }: BankAccountFormProps) {
  const [formData, setFormData] = useState({
    accountHolder: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
    branchName: '',
    upiId: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/banking/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...formData }),
      });

      const data = await res.json();

      if (data.success) {
        alert('Bank account saved successfully!');
        onSuccess();
      } else {
        alert(data.error);
      }
    } catch (error) {
      console.error('Bank Account Error:', error);
      alert('Failed to save bank account');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg">
      <h3 className="text-xl font-bold mb-4">🏦 Bank Account Details</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-2">Account Holder Name</label>
          <input
            type="text"
            value={formData.accountHolder}
            onChange={(e) => setFormData({ ...formData, accountHolder: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Account Number</label>
          <input
            type="text"
            value={formData.accountNumber}
            onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">IFSC Code</label>
          <input
            type="text"
            value={formData.ifscCode}
            onChange={(e) => setFormData({ ...formData, ifscCode: e.target.value.toUpperCase() })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="ABCD0123456"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Bank Name</label>
          <input
            type="text"
            value={formData.bankName}
            onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">Branch Name (Optional)</label>
          <input
            type="text"
            value={formData.branchName}
            onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">UPI ID (Optional)</label>
          <input
            type="text"
            value={formData.upiId}
            onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
            className="w-full p-3 border border-gray-300 rounded-lg"
            placeholder="yourname@upi"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all disabled:opacity-50"
        >
          {isSubmitting ? '⏳ Saving...' : '💾 Save Bank Account'}
        </button>
      </div>
    </form>
  );
}
