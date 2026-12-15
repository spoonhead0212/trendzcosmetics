import express from 'express'
import { addToCart, clearCart, decreaseQuantity, deleteItem, getAllCarts, getLoggedUserCart, increaseQuantity} from '../controller/cartController'
import { protect, restrictTo } from '../controller/authController'


const router = express.Router()

router.use(protect, restrictTo('user'))

router.route('/')
.get(getAllCarts)
.post(addToCart)

router.route('/mycart').get(getLoggedUserCart)

router.route('/increment')
.patch(
    increaseQuantity,
)
router.route('/decrement')
.patch(
    decreaseQuantity
)

router.route('/clear-cart')
.delete(clearCart)

router.route('/:productId')
.delete(deleteItem)

export default router