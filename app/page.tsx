'use client';

import { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';

export default function Home() {
  const [amount, setAmount] = useState('50000');
  const [loading, setLoading] = useState(false);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`http://localhost:8080/api/payment/create?amount=${amount}&orderInfo=Payment for Order ${Date.now()}`, {
        method: 'POST',
      });
      
      const data = await response.json();
      
      if (data && data.payUrl) {
        window.location.href = data.payUrl;
      } else {
        alert('Failed to cleanup payment link');
      }
    } catch (error) {
      console.error(error);
      alert('Error connecting to backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-6 flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pink-100">
            <CreditCard className="h-6 w-6 text-pink-600" />
          </div>
        </div>
        
        <h1 className="mb-2 text-center text-2xl font-bold text-gray-900">MoMo Payment Demo</h1>
        <p className="mb-8 text-center text-gray-500">Enter amount to test Sandbox payment</p>

        <form onSubmit={handlePayment} className="space-y-6">
          <div>
            <label htmlFor="amount" className="mb-2 block text-sm font-medium text-gray-700">
              Amount (VND)
            </label>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 focus:border-pink-500 focus:outline-none focus:ring-pink-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center rounded-lg bg-[#A50064] px-4 py-3 font-bold text-white transition hover:bg-[#860051] disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              'Pay with MoMo'
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center text-xs text-gray-400">
          Powered by Spring Boot & Next.js
        </div>
      </div>
    </div>
  );
}
