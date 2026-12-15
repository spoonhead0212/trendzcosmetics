'use client';

import { useEffect, useState } from 'react';
import { useOrder } from '@/Hook/tanstackHook/useOrder';
import type { Order } from '@/types/order';

type OrderStatusTogglesProps = {
  order: Order;
};

type SwitchProps = {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
};

function SlideToggle({
  label,
  description,
  checked,
  disabled,
  onToggle,
}: SwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-3">
      <div>
        <p className="text-sm font-medium text-slate-900">{label}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer disabled:opacity-50 ${
          checked ? 'bg-black' : 'bg-slate-200'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

export function OrderStatusToggles({ order }: OrderStatusTogglesProps) {
  const { updateOrderStatus, isUpdatingOrderStatus } = useOrder();

  const [isShipped, setIsShipped] = useState(
    order.status === 'shipped' || order.status === 'completed'
  );
  const [isCompleted, setIsCompleted] = useState(order.status === 'completed');

  useEffect(() => {
    setIsShipped(order.status === 'shipped' || order.status === 'completed');
    setIsCompleted(order.status === 'completed');
  }, [order.status]);

  const handleShippedToggle = async () => {
    const nextShipped = !isShipped;
    const nextStatus = nextShipped ? 'shipped' : 'processing';

    setIsShipped(nextShipped);
    if (!nextShipped) {
      setIsCompleted(false);
    }

    try {
      await updateOrderStatus({ orderId: order._id, status: nextStatus });
    } catch {
      setIsShipped(order.status === 'shipped' || order.status === 'completed');
      setIsCompleted(order.status === 'completed');
    }
  };

  const handleCompletedToggle = async () => {
    const nextCompleted = !isCompleted;
    const nextStatus = nextCompleted ? 'completed' : 'shipped';

    setIsCompleted(nextCompleted);
    if (nextCompleted) {
      setIsShipped(true);
    }

    try {
      await updateOrderStatus({ orderId: order._id, status: nextStatus });
    } catch {
      setIsShipped(order.status === 'shipped' || order.status === 'completed');
      setIsCompleted(order.status === 'completed');
    }
  };

  return (
    <div className="space-y-3 font-db-font">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-mono">Order #{order._id.slice(-8)}</span>
        <span className="capitalize">Current: {order.status}</span>
      </div>

      <SlideToggle
        label="Shipped"
        description="Mark order as shipped"
        checked={isShipped}
        disabled={isUpdatingOrderStatus}
        onToggle={handleShippedToggle}
      />

      <SlideToggle
        label="Completed"
        description="Mark order as completed"
        checked={isCompleted}
        disabled={isUpdatingOrderStatus}
        onToggle={handleCompletedToggle}
      />
    </div>
  );
}