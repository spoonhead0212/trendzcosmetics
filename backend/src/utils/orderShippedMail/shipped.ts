import Order from '../../models/orderModel';
import { orderShippedEmail } from './orderShippedEmail';

export async function notifyCustomerOrderShipped(orderId: string) {
    // find other with ID and populaye necessary fields for user and items
  const fullOrder = await Order.findById(orderId)
    .populate('user', 'email name')
    .populate('orderItems.product', 'productName');

    // end programme if you cant find other
  if (!fullOrder) return;

  //collect order's user's mail and name
  const customer = fullOrder.user as {
    email?: string;
    name?: string;
  } | null;

//   end programme if you can fin the user's email
  if (!customer?.email) {
    console.warn('Order paid, but customer email was not found on user:', orderId);
    return;
  }

//   call mail function
  await orderShippedEmail({
    customerEmail: customer.email,
    customerName: customer.name,
    order: fullOrder,
  });
}