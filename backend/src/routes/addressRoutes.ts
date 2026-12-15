import express from 'express';
import { createAddress, deleteAddress, getMyAddresses, updateAddress } from '../controller/addressController';
import { protect } from '../controller/authController';

const router = express.Router();

router.use(protect);

router.post('/', createAddress);
router.get('/', getMyAddresses);
router.route('/:id')
 .patch(updateAddress)
 .delete(deleteAddress)

export default router;
