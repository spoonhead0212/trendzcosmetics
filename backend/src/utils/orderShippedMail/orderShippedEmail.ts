
import { getMailTransporter } from '../mailTransporter';
import { IOrder } from '../../models/orderModel';

export async function orderShippedEmail(params: {
  customerEmail: string;
  customerName?: string;
  order: IOrder;
}) {
    // extract mail, name an order
  const { customerEmail, customerName, order } = params;

//   NO CUSTOMER
  if (!customerEmail) {
    throw new Error('Customer email is required to send shipped notification');
  }

//   TRANSPOTER
  const transporter = getMailTransporter();

//   EMAIL SENDER
  const sender = process.env.EMAIL_FROM || process.env.SMTP_USER;

//   NO SENDER
  if (!sender) {
    throw new Error('Email sender is not configured');
  }

//   STORE NAME AND SHORT ID
  const storeName = process.env.STORE_NAME || 'Our Store';
  const shortId = String(order._id).slice(-8);

  const shippingAddress = [
    order.shippingAddress.recipientName,
    order.shippingAddress.street,
    order.shippingAddress.city,
    order.shippingAddress.localGovernmentArea,
    order.shippingAddress.state,
    order.shippingAddress.phone,
  ].filter(Boolean).join(', ');

  const itemsText = order.orderItems
    .map((item: any, index: number) => {
      const productName =
        typeof item.product === 'object' && item.product?.productName
          ? item.product.productName
          : `Item ${index + 1}`;

      const lineTotal = (
        Number(item.price) * Number(item.quantity)
      ).toFixed(2);

      return `- ${productName} x${item.quantity} — ₦${lineTotal}`;
    })
    .join('\n');

  const text = [
    `Hi ${customerName || 'Customer'},`,
    '',
    `Good news! Your order #${shortId} has been shipped and is on its way to you.`,
    '',
    'Order Summary:',
    `- Order Number: #${shortId}`,
    `- Total Amount: ₦${Number(order.totalPrice).toFixed(2)}`,
    '',
    'Items:',
    itemsText,
    '',
    'Shipping Address:',
    shippingAddress,
    '',
    'You will receive another update once your order has been delivered and completed.',
    'If you have any questions, simply reply to this email.',
    '',
    'Thank you for shopping with us,',
    storeName,
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
      <h2>Your Order Has Shipped!</h2>

      <p>Hi <strong>${customerName || 'Customer'}</strong>,</p>

      <p>Good news! Your order <strong>#${shortId}</strong> has been shipped and is on its way to you.</p>

      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; margin: 16px 0;">
        <p><strong>Order Number:</strong> #${shortId}</p>
        <p><strong>Total Amount:</strong> ₦${Number(order.totalPrice).toFixed(2)}</p>
      </div>

      <h3>Items Ordered</h3>
      <pre style="background: #f9fafb; padding: 12px; border-radius: 8px;">${itemsText}</pre>

      <h3>Shipping Address</h3>
      <p>${shippingAddress}</p>

      <p>You will receive another update once your order has been delivered and completed.</p>

      <p>Thank you for shopping with us,<br /><strong>${storeName}</strong></p>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"${storeName}" <${sender}>`,
    to: customerEmail,
    subject: `Your order #${shortId} has shipped`,
    text,
    html,
  });

  return info;
}
