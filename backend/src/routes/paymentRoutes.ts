import express from 'express';
import { protect } from "../controller/authController";
import { initializePayment } from '../controller/paymentController';
import { verifyPayment } from '../controller/paymentVerifyAndWebhook';

const router = express.Router();

router.use(protect);

router.post('/initialize', initializePayment);
router.get('/verify/:reference', verifyPayment);

export default router;