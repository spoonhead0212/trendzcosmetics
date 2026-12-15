'use client';

import Link from 'next/link';
import { useOrder } from '@/Hook/tanstackHook/useOrder';

function getPaymentBadgeStyle(paymentStatus: string, paymentMethod: string) {
  if (paymentStatus === 'paid') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (paymentStatus === 'failed') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  if (paymentMethod === 'cod') {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

function getOrderStatusStyle(status: string) {
  if (status === 'completed') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (status === 'processing') {
    return 'bg-sky-50 text-sky-700 border-sky-200';
  }
  if (status === 'cancelled') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-slate-100 text-slate-700 border-slate-200';
}

export default function OrdersPage() {
  const { data: orders, isLoading, isError, error, refetch } = useOrder();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-4">
        <p className="text-xs font-medium tracking-widest uppercase text-slate-400">
          Loading your orders...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 shadow-sm">
          <h1 className="text-sm font-bold uppercase tracking-wider text-slate-900">
            Could Not Load Orders
          </h1>
          <p className="text-xs text-slate-600">
            {(error as Error)?.message || 'Something went wrong while loading your orders.'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="py-2.5 px-5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-black transition cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
          <div>
            <h1 className="text-lg font-bold tracking-tight uppercase text-slate-900">
              My Orders
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Keep your Order ID or Payment Reference handy if you ever need support.
            </p>
          </div>

          <Link
            href="/checkout"
            className="py-2.5 px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50 transition"
          >
            Back to Checkout
          </Link>
        </div>

        {/* Empty State */}
        {orders.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-3xl p-10 text-center space-y-3 shadow-sm">
            <p className="text-sm font-bold text-slate-900">No orders yet</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Once you place an order, it will show up here with its payment status, items, and delivery details.
            </p>
            <div className="pt-2">
              <Link
                href="/"
                className="inline-block py-3 px-6 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-black transition"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const paymentLabel =
                order.paymentMethod === 'cod' && order.paymentStatus === 'pending'
                  ? 'Pay on Delivery'
                  : `Payment: ${order.paymentStatus}`;

              return (
                <article
                  key={order._id}
                  className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-5"
                >
                  {/* Top Meta & Badges */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500">
                        Order ID:{' '}
                        <span className="font-mono font-semibold text-slate-900 select-all">
                          {order._id}
                        </span>
                      </p>
                      {order.paymentReference && (
                        <p className="text-xs text-slate-500">
                          Reference:{' '}
                          <span className="font-mono text-slate-700 select-all">
                            {order.paymentReference}
                          </span>
                        </p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        Placed {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span
                        className={`px-3 py-1 rounded-full border capitalize ${getPaymentBadgeStyle(
                          order.paymentStatus,
                          order.paymentMethod
                        )}`}
                      >
                        {paymentLabel}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full border capitalize ${getOrderStatusStyle(
                          order.status
                        )}`}
                      >
                        Order: {order.status}
                      </span>
                    </div>
                  </div>

                  {/* Items Breakdown */}
                  <div className="space-y-2.5">
                    <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Items ({order.orderItems.length})
                    </h2>
                    <div className="divide-y divide-slate-100 rounded-2xl bg-[#F8F9FA] border border-slate-100 px-4">
                      {order.orderItems.map((item, idx) => {
                        const itemName =
                          typeof item.product === 'object' && item.product?.productName
                            ? item.product.productName
                            : `Product ${idx + 1}`;

                        return (
                          <div
                            key={item._id || idx}
                            className="py-3 flex items-center justify-between gap-4 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-slate-900">{itemName}</p>
                              <p className="text-[11px] text-slate-500">
                                Qty: {item.quantity} × ${item.price.toFixed(2)}
                              </p>
                            </div>
                            <p className="font-bold text-slate-900">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  {order.shippingAddress && (
                    <div className="rounded-2xl bg-[#F8F9FA] border border-slate-100 p-4 text-xs space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Delivery Address ({order.shippingAddress.label})
                      </p>
                      <p className="font-semibold text-slate-900">
                        {order.shippingAddress.recipientName} • {order.shippingAddress.phone}
                      </p>
                      <p className="text-slate-600">
                        {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                        {order.shippingAddress.localGovernmentArea},{' '}
                        {order.shippingAddress.state}
                      </p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      Method: <strong className="text-slate-800">{order.paymentMethod}</strong>
                    </span>
                    <div className="text-right">
                      <span className="text-[11px] text-slate-500 mr-2">Total</span>
                      <span className="text-base font-bold text-slate-900">
                        ${order.totalPrice.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}