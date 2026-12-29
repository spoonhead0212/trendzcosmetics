// 'use client'
// import type { Order } from '@/types/order';

// interface OrderDetails {
//  order: Order;
// };

// export default function OrderDetailsModalContent({order}: OrderDetails) {
//   return (
//     <div>
//       {/* BUILD THE CONTENT IN HERE */}
//     </div>
//   )
// }


'use client';

import type { Order } from '@/types/order';

interface OrderDetails {
  order: Order;
}

type OrderProduct = {
  _id?: string;
  id?: string;
  productName?: string;
  category?: string;
  image?: string;
};

function isPopulatedProduct(product: unknown): product is OrderProduct {
  return typeof product === 'object' && product !== null;
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatAddress(address: Order['shippingAddress']) {
  return [
    address.street,
    address.localGovernmentArea,
    address.city,
    address.state,
  ]
    .filter(Boolean)
    .join(', ');
}

function formatDateTime(value?: string | Date) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const datePart = date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  });
  const timePart = date
    .toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .toLowerCase()
    .replace(' ', '');

  return `${datePart}; ${timePart}`;
}

export default function OrderDetailsModalContent({ order }: OrderDetails) {
  const formattedAddress = formatAddress(order.shippingAddress);
  const trackingReference = order.paymentReference ?? order._id;

  return (
    <div className="w-full space-y-4 max-h-[75vh] overflow-y-auto scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
      {/* Order Items */}
      <div className="space-y-3">
        {order.orderItems.map((item, index) => {
          const product = isPopulatedProduct(item.product) ? item.product : null;
          const productKey =
            product?._id ??
            product?.id ??
            (typeof item.product === 'string' ? item.product : index);
          const productName = product?.productName ?? 'Product';
          const category = product?.category ?? 'Item';
          const image = product?.image;
          const lineTotal = item.price * item.quantity;

          return (
            <div
              key={`${productKey}-${index}`}
              className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200/80 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-neutral-100">
                  {image ? (
                    <img
                      src={image}
                      alt={productName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-8 w-6 rounded-md border-2 border-neutral-300" />
                  )}
                </div>

                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-[12px] text-neutral-400">{category}</p>
                  <h3 className="truncate text-[12px] font-medium text-neutral-900">
                    {productName}
                  </h3>
                  <p className="text-sm text-neutral-500">
                    Qty :{' '}
                    <span className="text-neutral-700">{item.quantity}</span>
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right text-[12px]">
                <p className="font-medium text-neutral-900">
                  {formatPrice(lineTotal)}
                </p>
                {item.quantity > 1 && (
                  <p className="text-xs text-neutral-400">
                    {formatPrice(item.price)} each
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Summary */}
      <div className="text-[12px] rounded-2xl border border-neutral-200/80 bg-white px-5 py-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-medium text-neutral-900">
            Order Summary
          </h2>
          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium capitalize text-neutral-700">
            {order.status}
          </span>
        </div>

        <dl className="space-y-3.5 text-[12px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-neutral-400">Order ID</dt>
            <dd className="truncate font-medium text-neutral-800">
              {order._id}
            </dd>
          </div>

          <div className="flex items-start justify-between gap-4">
            <dt className="shrink-0 text-neutral-400">Shipping Address</dt>
            <dd className="max-w-[65%] text-right font-medium text-neutral-800">
              <span className="block truncate">{formattedAddress || '—'}</span>
              <span className="block text-xs font-normal text-neutral-500">
                {order.shippingAddress.recipientName} ·{' '}
                {order.shippingAddress.phone}
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-neutral-400">Payment</dt>
            <dd className="text-right font-medium uppercase text-neutral-800">
              {order.paymentMethod}{' '}
              <span className="ml-1 font-normal capitalize text-neutral-500">
                ({order.paymentStatus})
              </span>
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-neutral-400">Payment Ref</dt>
            <dd className="truncate font-medium text-neutral-800">
              {trackingReference}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4">
            <dt className="text-neutral-400">Created At</dt>
            <dd className="text-right font-medium text-neutral-800">
              {formatDateTime(order.createdAt)}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-neutral-100 pt-3.5">
            <dt className="text-neutral-500">Total</dt>
            <dd className="text-base font-semibold text-neutral-900">
              {formatPrice(order.totalPrice)}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
