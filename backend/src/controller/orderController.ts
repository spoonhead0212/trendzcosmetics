import { Request, Response, NextFunction } from 'express';
import Order from '../models/orderModel';
import { Cart } from '../models/cartModel';
import Address from '../models/addressModel';
import AppError from '../error/appError';
import { catchAsync } from '../error/catchAsync';
import mongoose from 'mongoose';
import { notifyCustomerOrderShipped } from '../utils/orderShippedMail/shipped';
import { notifyCustomerOrderCompleted } from '../utils/orderCompletedEmail/completed';
import { assertInStock } from '../utils/stocks';

type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const VALID_STATUSES = Object.keys(ALLOWED_TRANSITIONS) as OrderStatus[];

// GET CURRENT USER'S ORDER
export const getMyOrders = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user?.id;

  if (!userId) {
    return next(new AppError('Unauthorized', 401));
  }

  console.log(userId);

  const orders = await Order.find({ user: userId }).populate({
        path: 'orderItems.product',
        select: 'productName image price'
    })
    .sort('-createdAt')
    .lean();

  res.status(200).json({
    status: 'success',
    results: orders.length,
    data: {
      orders,
    },
  });
});

export const createOrder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user?.id;
  const { addressId, paymentMethod } = req.body;

  if (!addressId || !paymentMethod) {
    return next(new AppError('Please provide a delivery address and payment method', 400));
  }

  // 1. Fetch user's cart
  const cart = await Cart.findOne({ user: userId });
  if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
    return next(new AppError('Your cart is empty', 404));
  }

  // 2. Verify selected address belongs to user
  await assertInStock(
    cart.cartItems.map((i) => ({ product: i.product, quantity: i.quantity }))
  );
  
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    return next(new AppError('Invalid delivery address selected', 404));
  }



  // 3. Calculate total price matching frontend rules
  const subtotal = cart.totalCartPrice || 0;
  const deliveryFee = subtotal > 0 ? 5.00 : 0;
  const taxes = subtotal > 0 ? 5.00 : 0;
  const totalPrice = subtotal + deliveryFee + taxes;

  // 4. Create the order with an address snapshot
  const order = await Order.create({
    user: userId,
    orderItems: cart.cartItems,
    shippingAddress: {
      label: address.label,
      recipientName: address.recipientName.trim(),
      phone: address.phone.trim(),
      street: address.street.trim(),
      city: address.city.trim(),
      state: address.state.trim(),
      localGovernmentArea: address.localGovernmentArea.trim(),
    },
    paymentMethod,
    totalPrice,
  });


  // 5. Empty the user's cart post-checkout
  await Cart.findOneAndDelete({ user: userId });

  res.status(201).json({
    status: 'success',
    data: {
      order,
    },
  });
});

export const updateOrderStatus = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const PAYSTACK_SECRET_KEY = process.env.TEST_SECRET_KEY as string;
    const { id } = req.params;
    const { status } = req.body as { status?: string };

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return next(new AppError('Invalid order ID', 400));
    }

    if (!status || !VALID_STATUSES.includes(status as OrderStatus)) {
      return next(new AppError('Invalid or missing order status', 400));
    }

    const nextStatus = status as OrderStatus;

    const order = await Order.findById(id);
    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    // Prevent shipping an unpaid card order
    if (
      nextStatus === 'shipped' &&
      order.paymentMethod === 'card' &&
      order.paymentStatus !== 'paid'
    ) {
      return next(new AppError('Cannot ship an unpaid card order', 400));
    }

    // Validate allowed state transitions
    const allowedNext = ALLOWED_TRANSITIONS[order.status as OrderStatus] ?? [];
    if (!allowedNext.includes(nextStatus)) {
      return next(
        new AppError(
          `Cannot transition order from "${order.status}" to "${nextStatus}"`,
          400
        )
      );
    }

    // Handle Paystack refund if cancelling a paid card order
    if (
      nextStatus === 'cancelled' &&
      order.paymentMethod === 'card' &&
      order.paymentStatus === 'paid' &&
      order.paymentReference
    ) {
      if (!PAYSTACK_SECRET_KEY) {
        return next(
          new AppError(
            'PAYSTACK_SECRET_KEY is missing from environment variables',
            500
          )
        );
      }

      const refundRes = await fetch('https://api.paystack.co/refund', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transaction: order.paymentReference,
        }),
      });

      const refundJson = await refundRes.json();
      if (!refundRes.ok || !refundJson.status) {
        return next(
          new AppError(
            refundJson.message || 'Paystack refund failed; order not cancelled',
            502
          )
        );
      }

      order.paymentStatus = 'refunded';
    }

    // Mark COD orders as paid upon completion if not yet paid
    if (
      nextStatus === 'completed' &&
      order.paymentMethod === 'cod' &&
      order.paymentStatus === 'pending'
    ) {
      order.paymentStatus = 'paid';
      order.paidAt = new Date();
    }

    order.status = nextStatus;
    await order.save({ validateBeforeSave: true });

    await order.populate('user', 'name email');
    await order.populate('orderItems.product', 'productName image price');

    const customer = order.user as unknown as {
      name?: string;
      email?: string;
    } | null;

    if (
      customer?.email &&
      (nextStatus === 'shipped' || nextStatus === 'completed')
    ) {
      const customerName = customer.name || 'Customer';

      try {
        if (nextStatus === 'shipped') {
          await notifyCustomerOrderShipped(order._id.toString());
        }

        if (nextStatus === 'completed') {
          await notifyCustomerOrderCompleted(order._id.toString())
        }
      } catch (emailError) {
        console.error(`Failed to send ${nextStatus} email:`, emailError);
      }
    }

    res.status(200).json({
      status: 'success',
      data: {
        order,
      },
    });
  }
);

// GET ALL ORDERS
export const getAllOrders = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    if (req.query.status) {
      filter.status = String(req.query.status);
    }

    if (req.query.paymentStatus) {
      filter.paymentStatus = String(req.query.paymentStatus);
    }

    if (req.query.search) {
      const searchTerm = String(req.query.search).trim();
      const orConditions: Record<string, unknown>[] = [
        { paymentReference: { $regex: searchTerm, $options: 'i' } },
        { 'shippingAddress.recipientName': { $regex: searchTerm, $options: 'i' } },
      ];

      if (mongoose.Types.ObjectId.isValid(searchTerm)) {
        orConditions.push({ _id: new mongoose.Types.ObjectId(searchTerm) });
      }

      filter.$or = orConditions;
    }

    const [orders, totalResults] = await Promise.all([
      Order.find(filter)
        .populate('user', 'name email')
        .populate('orderItems.product', 'productName image price')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    if (!orders) {
      return next(new AppError('Could not retrieve orders', 400));
    }

    const totalPages = Math.max(1, Math.ceil(totalResults / limit));

    res.status(200).json({
      status: 'success',
      results: orders.length,
      totalResults,
      totalPages,
      currentPage: page,
      data: {
        orders,
      },
    });
  }
);

export const getOrder = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id as string)) {
      return next(new AppError('Invalid order ID', 400));
    }

    const order = await Order.findById(id)
      .populate('user', 'name email _id')
      .populate('orderItems.product', 'productName image price _id');

    if (!order) {
      return next(new AppError('No order found with that ID', 404));
    }

    // Allow order owner or admin
    const isAdmin = req.user?.role === 'admin';

    if (!isAdmin) {
      return next(new AppError('You do not have permission to view this order', 403));
    }

    res.status(200).json({
      status: 'success',
      data: {
        order,
      },
    });
  }
);