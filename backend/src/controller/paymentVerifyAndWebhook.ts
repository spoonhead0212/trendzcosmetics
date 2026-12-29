import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../error/catchAsync';
import AppError from '../error/appError';
import Order, { IOrder } from '../models/orderModel';
import { notifyCustomerOrderPaid } from '../utils/orderReceivedEmail/sendPaidMail';
import { markOrderPaid } from '../utils/markOrderPaid';

interface PaystackTransaction {
  status: string;
  amount: number; // in kobo
  reference: string;
  metadata?: {
    orderId?: string;
  };
}

async function confirmOrderPayment(order: IOrder, tx: PaystackTransaction) {
  const expectedAmountInKobo = Math.round(order.totalPrice * 100);
  const paidAmountInKobo = Number(tx.amount);

  if (paidAmountInKobo < expectedAmountInKobo) {
    throw new AppError('Paid amount does not match order total', 400);
  }

  // Returns the order only for the FIRST caller; null if already processed
  const updated = await markOrderPaid(order._id.toString());

  if (updated) {
    try {
      await notifyCustomerOrderPaid(updated._id.toString());
    } catch (emailErr) {
      console.error('Failed to send order receipt email:', emailErr);
    }
  }

  // Return the latest version so the response shows the paid status
  return (await Order.findById(order._id)) ?? order;
}

export const verifyPayment = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
    const PAYSTACK_SECRET_KEY = process.env.TEST_SECRET_KEY as string;
    if (!PAYSTACK_SECRET_KEY) {
      return next(new AppError('PAYSTACK_SECRET_KEY is missing from environment variables', 500));
    }

    const { reference } = req.params;
    const userId = req.user?._id || req.user?.id;

    const order = await Order.findOne({
      paymentReference: reference,
      ...(userId ? { user: userId } : {}),
    });

    if (!order) {
      return next(new AppError('Order not found for this payment reference', 404));
    }

    const paystackRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent((reference as string))}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
      }
    );

    const paystackJson = await paystackRes.json();
    const tx: PaystackTransaction | undefined = paystackJson?.data;

    if (!paystackRes.ok || !paystackJson?.status || !tx) {
      return next(new AppError('Unable to verify payment with Paystack', 502));
    }

    if (tx.status !== 'success') {
      if (order.paymentStatus !== 'paid') {
        order.paymentStatus = 'failed';
        await order.save();
      }
      res.status(200).json({
        status: 'failed',
        message: `Payment ${tx.status}`,
        data: { order },
      });
      return
    }

    // await confirmOrderPayment(order, tx);

    // res.status(200).json({
    //   status: 'success',
    //   data: { order },
    // });
    const paidOrder = await confirmOrderPayment(order, tx);

    res.status(200).json({
      status: 'success',
      data: { order: paidOrder },
    });
  }
);

export const handlePaystackWebhook = async (req: Request, res: Response) => {
  const PAYSTACK_SECRET_KEY = process.env.TEST_SECRET_KEY as string;
  const signature = req.headers['x-paystack-signature'] as string | undefined;

  if (!PAYSTACK_SECRET_KEY || !signature) {
    return res.status(401).send('Unauthorized');
  }

  const rawBody = Buffer.isBuffer(req.body)
    ? req.body
    : Buffer.from(JSON.stringify(req.body));

  const expectedSignature = crypto
    .createHmac('sha512', PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest('hex');

  if (expectedSignature !== signature) {
    return res.status(401).send('Invalid signature');
  }

  const event = Buffer.isBuffer(req.body)
    ? JSON.parse(rawBody.toString('utf8'))
    : req.body;

  if (event?.event === 'charge.success' && event?.data) {
    const tx: PaystackTransaction = event.data;
    const order = await Order.findOne({
      $or: [
        ...(tx.reference ? [{ paymentReference: tx.reference }] : []),
        ...(tx.metadata?.orderId ? [{ _id: tx.metadata.orderId }] : []),
      ],
    });

    if (order) {
      try {
        await confirmOrderPayment(order, tx);
      } catch {
        // Ignore mismatched amount here; return 200 so Paystack stops retrying
      }
    }
  }

  return res.status(200).send('OK');
};

