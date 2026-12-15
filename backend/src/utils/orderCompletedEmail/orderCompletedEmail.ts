import { getMailTransporter } from '../mailTransporter';
import { IOrder } from '../../models/orderModel';

type OrderItemWithProduct = {
  product?: { productName?: string } | unknown;
  price: number | string;
  quantity: number | string;
};

export async function orderCompletedEmail(params: {
  customerEmail: string;
  customerName?: string;
  order: IOrder;
}) {
  const { customerEmail, customerName, order } = params;

  if (!customerEmail) {
    throw new Error('Customer email is required to send order completion notification');
  }

  const transporter = getMailTransporter();
  const sender = process.env.EMAIL_FROM || process.env.SMTP_USER;

  if (!sender) {
    throw new Error('Email sender is not configured');
  }

  const storeName = process.env.STORE_NAME || 'Our Store';
  const recipientName = customerName || 'Customer';
  const shortId = String(order._id).slice(-8);
  const totalAmount = Number(order.totalPrice).toFixed(2);

  const itemsText = (order.orderItems as OrderItemWithProduct[])
    .map((item, index) => {
      const productName =
        typeof item.product === 'object' &&
        item.product !== null &&
        'productName' in item.product &&
        typeof item.product.productName === 'string'
          ? item.product.productName
          : `Item ${index + 1}`;

      const lineTotal = (Number(item.price) * Number(item.quantity)).toFixed(2);

      return `- ${productName} x${item.quantity} — ₦${lineTotal}`;
    })
    .join('\n');

  const text = [
    `Hi ${recipientName},`,
    '',
    `Your order #${shortId} has been delivered and marked as completed. We hope you enjoy your purchase.`,
    '',
    'Order Summary:',
    `- Order Number: #${shortId}`,
    ...(itemsText ? ['', 'Items:', itemsText] : []),
    `- Total Amount: ₦${totalAmount}`,
    '',
    'If anything is missing or you need assistance with your items, reply to this email and our team will be happy to help.',
    '',
    'Thank you for your order,',
    storeName,
  ].join('\n');

  return transporter.sendMail({
    from: `"${storeName}" <${sender}>`,
    to: customerEmail,
    subject: `Your order #${shortId} is complete`,
    text,
  });
}