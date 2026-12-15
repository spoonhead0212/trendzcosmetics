import express from 'express'
import { addReview, deleteReview, getAllReview, getAReview, setProductUserIds, updateReview } from '../controller/reviewController'
import { protect, restrictTo } from '../controller/authController'

const router = express.Router({mergeParams: true}) 
//{mergeParams: true} this is important for the deflected route from product to work when adding a new review

router.route('/')
.get(getAllReview)
.post(
    protect, 
    restrictTo('user'),
    setProductUserIds,
    addReview
)

router.route('/:id')
.get(getAReview);

router.route('/:id')
.patch(
    protect,
    restrictTo('user'), 
    updateReview
)
.delete(
    protect,
    restrictTo('user', 'admin'),
    deleteReview
);

// router.route('/:id')
// .get(getAReview)
// .delete(deleteReview)
// .patch(updateReview)

export default router