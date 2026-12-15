import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../error/catchAsync';
import AppError from '../error/appError';
import Order from '../models/orderModel';
import User from '../models/userModel';



export const initializePayment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {

    const PAYSTACK_SECRET_KEY = process.env.TEST_SECRET_KEY as string;
    const FRONTEND_URL = process.env.FRONTEND_URL as string;

    if (!PAYSTACK_SECRET_KEY) {
        console.log('PAYSTACK_SECRET_KEY is missing');
        return next(new AppError('Something went wrong', 500));
    }
    
    const userId = req.user?._id;
    const { orderId } = req.body;

    // 1. Find the customer's order
    const order = await Order.findOne({
      _id: orderId,
      user: userId,
    });

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    // 2. Only card payments can use Paystack
    if (order.paymentMethod !== 'card') {
      return next(new AppError('This order is not a card payment', 400));
    }

    if (order.paymentStatus === 'paid') {
      return next(new AppError('This order has already been paid', 400));
    }

    // 3. Get customer's email
    const user = await User.findById(userId).select('email');

    if (!user?.email) {
      return next(new AppError('Customer email not found', 400));
    }

    // 4. Generate a unique transaction reference
    const reference = `order_${order._id}_${Date.now()}`;

    // 5. Convert naira to kobo
    const amount = Math.round(order.totalPrice * 100);

    // 6. Save the reference to the order
    order.paymentReference = reference;
    await order.save();

    // 7. Send transaction details to Paystack
    const response = await fetch(
      'https://api.paystack.co/transaction/initialize',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: user.email,
          amount,
          reference,
          callback_url: `${FRONTEND_URL}/payment/callback`,
          metadata: {
            orderId: order._id.toString(),
          },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok || !data.status) {
      return next(
        new AppError(data.message || 'Unable to initialize payment', 400)
      );
    }

    // 8. Return Paystack checkout URL
    res.status(200).json({
      status: 'success',
      data: {
        authorizationUrl: data.data.authorization_url,
        reference: data.data.reference,
      },
    });
});