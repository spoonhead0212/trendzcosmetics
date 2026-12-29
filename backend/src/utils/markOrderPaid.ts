import Order from '../models/orderModel';
import { decrementStock } from './stocks';

// Returns the order if THIS call marked it paid, or null if it was already paid.
export async function markOrderPaid(orderId: string) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, paymentStatus: { $ne: 'paid' } },
    [
      {
        $set: {
          paymentStatus: 'paid',
          paidAt: new Date(),
          // same rule as before: only move pending -> processing
          status: {
            $cond: [{ $eq: ['$status', 'pending'] }, 'processing', '$status'],
          },
        },
      },
    ],
    { new: true }
  );

  if (!order) return null;

  const ok = await decrementStock(order.orderItems as any);

  if (!ok) {
    await Order.updateOne({ _id: order._id }, { stockIssue: true });
    console.error(`Order ${order._id} paid but insufficient stock. Refund or restock needed.`);
  }

  return order;
}