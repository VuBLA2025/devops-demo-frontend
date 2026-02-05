'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';

function PaymentResult() {
  const searchParams = useSearchParams();
  const resultCode = searchParams.get('resultCode');
  const message = searchParams.get('message');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (resultCode === '0') {
      setIsSuccess(true);
    }
  }, [resultCode]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl text-center">
        <div className="mb-6 flex justify-center">
          {isSuccess ? (
            <CheckCircle className="h-20 w-20 text-green-500" />
          ) : (
            <XCircle className="h-20 w-20 text-red-500" />
          )}
        </div>

        <h1 className="mb-2 text-2xl font-bold text-gray-900">
          {isSuccess ? 'Payment Successful!' : 'Payment Failed'}
        </h1>

        <p className="mb-8 text-gray-500">
          {message || (isSuccess ? 'Thank you very much.' : 'Please try again.')}
        </p>

        <div className="rounded-lg bg-gray-100 p-4 mb-6 text-left text-sm font-mono overflow-auto">
          <p>Result Code: {resultCode}</p>
        </div>

        <Link
          href="/"
          className="inline-block w-full rounded-lg bg-gray-900 px-4 py-3 font-bold text-white transition hover:bg-gray-800"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function ReturnPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PaymentResult />
    </Suspense>
  );
}
