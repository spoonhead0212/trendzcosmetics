import Order from '../../models/orderModel';
import { sendOrderPaidEmail } from './orderReceiptEmail';

export async function notifyCustomerOrderPaid(orderId: string) {
  const fullOrder = await Order.findById(orderId)
    .populate('user', 'email name')
    .populate('orderItems.product', 'productName');

  if (!fullOrder) return;

  const customer = fullOrder.user as {
    email?: string;
    name?: string;
    firstName?: string;
  } | null;

  if (!customer?.email) {
    console.warn('Order paid, but customer email was not found on user:', orderId);
    return;
  }

  await sendOrderPaidEmail({
    customerEmail: customer.email,
    customerName: customer.name,
    order: fullOrder,
  });
}