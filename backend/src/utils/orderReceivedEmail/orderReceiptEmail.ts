import { getMailTransporter } from '../mailTransporter';
import { IOrder } from '../../models/orderModel';

export async function sendOrderPaidEmail(params: {
  customerEmail: string;
  customerName?: string;
  order: IOrder;
}) {
  const { customerEmail, customerName, order } = params;

  if (!customerEmail) {
    throw new Error('Customer email is required to send order receipt');
  }

  // const transporter = createTransporter();
  const transporter = getMailTransporter();

  await transporter.verify();
  
  const sender = process.env.EMAIL_FROM || process.env.EMAIL_USER!;

  const itemsText = order.orderItems
    .map((item: any, index: number) => {
      const productName =
        typeof item.product === 'object' && item.product?.productName
          ? item.product.productName
          : `Item ${index + 1}`;
      const lineTotal = (Number(item.price) * Number(item.quantity)).toFixed(2);
      return `- ${productName} x${item.quantity} — $${lineTotal}`;
    })
    .join('\n');

  const text = [
    `Hello ${customerName || 'Customer'},`,
    '',
    'Your payment has been received and your order is now being processed.',
    '',
    `Order ID: ${order._id}`,
    order.paymentReference ? `Payment Reference: ${order.paymentReference}` : '',
    `Payment Status: ${order.paymentStatus}`,
    `Order Status: ${order.status}`,
    `Paid At: ${new Date(order.paidAt || Date.now()).toLocaleString()}`,
    '',
    'Items:',
    itemsText,
    '',
    `Total Paid: $${Number(order.totalPrice).toFixed(2)}`,
    '',
    'Delivery Address:',
    `${order.shippingAddress.recipientName} (${order.shippingAddress.phone})`,
    `${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.localGovernmentArea}, ${order.shippingAddress.state}`,
    '',
    'Thank you for shopping with us.',
  ]
    .filter(Boolean)
    .join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
      <h2 style="margin-bottom: 8px;">Order Confirmation & Receipt</h2>
      <p>Hello <strong>${customerName || 'Customer'}</strong>,</p>
      <p>We have received your payment and your order is now <strong>${order.status}</strong>.</p>

      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Order ID:</strong> ${order._id}</p>
        ${
          order.paymentReference
            ? `<p style="margin: 4px 0;"><strong>Payment Reference:</strong> ${order.paymentReference}</p>`
            : ''
        }
        <p style="margin: 4px 0;"><strong>Payment Status:</strong> ${order.paymentStatus}</p>
        <p style="margin: 4px 0;"><strong>Total Paid:</strong> $${Number(order.totalPrice).toFixed(2)}</p>
      </div>

      <h3>Items Ordered</h3>
      <pre style="background: #f9fafb; padding: 12px; border-radius: 8px; font-family: monospace;">${itemsText}</pre>

      <h3>Delivery Address</h3>
      <p style="margin: 4px 0;">${order.shippingAddress.recipientName} — ${order.shippingAddress.phone}</p>
      <p style="margin: 4px 0;">${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.localGovernmentArea}, ${order.shippingAddress.state}</p>
    </div>
  `;

  const info = await transporter.sendMail({
    from: sender, // Your email (or "Store Name <your-email>")
    to: customerEmail, // Customer's email
    subject: `Order Receipt — #${order._id}`,
    text,
    html,
  });

  return info;
}