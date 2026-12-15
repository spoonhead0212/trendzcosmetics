// frontend: app/payment/callback/page.tsx
'use client';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/helperF/helper';

// COMING BACK FROM PS PAYMENT INITIALIZATION PAGE.

interface CallbackOrder {
  _id: string;
  paymentReference?: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  totalPrice: number;
}

interface VerifyResponse {
  status: string;
  message?: string;
  data?: {
    order?: CallbackOrder;
  };
}

function CallbackView() {
  const searchParams = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  //  COLLECT ENDPOINT QUERIES

  const [status, setStatus] = useState<'loading' | 'paid' | 'failed'>('loading');
  const [order, setOrder] = useState<CallbackOrder | null>(null);
  const [message, setMessage] = useState('');

//   THSI RUNS ON PAGE LOAD
  useEffect(() => {
    
    if (!reference) {
      setStatus('failed');
      setMessage('Missing payment reference.');
      return;
    }
    // IF THERE IS NO REFERENCE END PROGRAMME AND SET STATUS AND MESSAGE

    let cancelled = false;
    // NOT CANCELLED

    async function verify() {
        
      try {
        const res = await apiFetch<VerifyResponse>(
          `/payments/verify/${encodeURIComponent(reference!)}`,
          { method: 'GET' }
        );
        // MAKE AN API CALL WITH THE REFERENCE

        if (cancelled) return;
        // IF CANCELLED END PROGRAMME

        const verifiedOrder = res?.data?.order ?? null;
        
        setOrder(verifiedOrder);

        if (verifiedOrder?.paymentStatus === 'paid') {
           setStatus('paid');
        } else {
           setStatus('failed');
           setMessage(res?.message || 'Payment was not completed.');
        }
      } catch (err: any) {
        if (!cancelled) {
          setStatus('failed');
          setMessage(err?.message || 'Could not verify payment.');
        }
      }
    }

    verify();
    return () => {
      cancelled = true;
    };
  }, [reference]);

  if (status === 'loading') {
    return <div className="p-8 text-xs">Verifying payment...</div>;
  }

  return (
    <div className="max-w-md mx-auto my-12 p-6 border rounded-2xl space-y-4">
      <h1 className="text-base font-bold">
        {status === 'paid' ? 'Payment Confirmed' : 'Payment Not Completed'}
      </h1>
      <p className="text-xs text-slate-600">
        {status === 'paid'
          ? 'Your payment is verified and your order is now processing.'
          : message}
      </p>

      <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
        {order?._id && (
          <div>
            <span className="text-slate-500">Order ID: </span>
            <span className="font-mono font-semibold">{order._id}</span>
          </div>
        )}
        {reference && (
          <div>
            <span className="text-slate-500">Reference: </span>
            <span className="font-mono">{reference}</span>
          </div>
        )}
      </div>

      <Link
        href="/orders"
        className="inline-block py-2 px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold"
      >
        View Orders
      </Link>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={<div className="p-8 text-xs">Loading...</div>}>
      <CallbackView />
    </Suspense>
  );
}