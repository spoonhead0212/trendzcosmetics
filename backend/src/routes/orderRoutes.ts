import express from 'express';
import { createOrder, getAllOrders, getMyOrders, getOrder, updateOrderStatus } from '../controller/orderController';
import { protect, restrictTo } from '../controller/authController';

const router = express.Router();

router.use(protect); // Protect all order routes

router.route('/')
  .get(getMyOrders)
  .post(createOrder);

router.get('/allorders', restrictTo('admin'), getAllOrders);

router.route('/:id/status').
patch(
    protect, 
    restrictTo('admin'), 
    updateOrderStatus
);

router.get('/:id', getOrder);


export default router;