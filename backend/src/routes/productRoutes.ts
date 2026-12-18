import express from 'express'
import { 
    addProduct, 
    compareProduct, 
    deleteProduct, 
    getAllProducts, 
    getASingleProduct, 
    getNewProducts, 
    getProductsByCategory, 
    getRelatedProducts, 
    searchProducts, 
    updateProduct 
} from '../controller/productController'
import { protect, restrictTo } from '../controller/authController';
import reviewRoute from './reviewRoutes'
import upload from '../middleware/productImageFile/upload';

const router = express.Router()

router.route('/')
.get(getAllProducts)
.post(
    protect,
    restrictTo('admin'),
    upload.single("image"),
    addProduct
)

router.get(
    "/search",
    protect,
    restrictTo('admin'), 
    searchProducts
);

router.use('/:productId/review', reviewRoute) // this is saying anytime you see that route redirect to reviewRoute

router.get('/new-arrival', getNewProducts);
router.get('/compare', compareProduct)

router.get('/:id', getASingleProduct)

router.get('/category/:category', getProductsByCategory);
router.get('/new-arrival', getNewProducts);

router.route('/:id')
.patch(
    protect,
    restrictTo('admin'),
    upload.single("image"),
    updateProduct
)
.delete(
    protect,
    restrictTo('admin'),
    deleteProduct
)

router.route('/:productId/related').get(getRelatedProducts);

export default router