'use client';
import { useState } from 'react';

export function PricingCalculator() {
  const [basePrice, setBasePrice] = useState(799);
  const [tier, setTier] = useState<'GENERAL' | 'RESEARCHER' | 'STUDENT'>('GENERAL');

  const percentages = { GENERAL: 20, RESEARCHER: 15, STUDENT: 10 };
  const userPrice = (basePrice * percentages[tier]) / 100;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg">
      <h3 className="text-xl font-bold mb-4">💰 Dynamic Pricing Calculator</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-2">Base Price (₹)</label>
          <input
            type="number"
            value={basePrice}
            onChange={(e) => setBasePrice(Number(e.target.value))}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2">User Tier</label>
          <select
            value={tier}
            onChange={(e) => setTier(e.target.value as any)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          >
            <option value="GENERAL">General (20%)</option>
            <option value="RESEARCHER">Researcher (15%)</option>
            <option value="STUDENT">Student (10%)</option>
          </select>
        </div>
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-lg text-center">
          <div className="text-sm text-gray-600">User Pays</div>
          <div className="text-3xl font-bold text-amber-600">₹{userPrice.toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}
