'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useOrder } from '@/Hook/tanstackHook/useOrder';
import OrderDetailsModalContent from '@/components/dashboardComponents/orderComponents/orderDetail';

function ViewOrder({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  const { getOrder } = useOrder();

  const { data: order, isLoading, isError, error } = getOrder(id);

  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        router.back();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [router]);

  return (
    <div
      onClick={() => router.back()}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[max(350px,60%)] rounded-xl bg-white p-5 shadow-lg"
      >
        {isLoading && (
          <p className="text-xs text-slate-500">Loading order...</p>
        )}

        {isError && (
          <p className="text-xs text-red-600">
            {error?.message || 'Failed to load order.'}
          </p>
        )}

        {!isLoading && !isError && !order && (
          <p className="text-xs text-slate-500">Order not found.</p>
        )}

        
        {order && <OrderDetailsModalContent order={order} />}
      </div>
    </div>
  );
}

export default ViewOrder
