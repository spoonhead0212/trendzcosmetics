import { NextFunction, Request, Response } from "express";
import Review from "../models/reviewModel";
import AppError from "../error/appError";
import { getAll, getOne, addNewReview} from "./handlerFactory";
import { catchAsync } from "../error/catchAsync";

export const deleteReview = catchAsync( async (req: Request, res: Response, next: NextFunction) => {
        // CHECK TO SEE IF THE REVIEW IS AVAILABLE
        const review = await Review.findById(req.params.id)

        if (!review) {
            return next(new AppError('No review found with that ID', 404));
        }

        // CHECK IF THE USER SENDING THE REQ IS THE SAME USER THAT OWNS THE REVIEW
        const isOwner = review.user.toString() === req.user?.id;
        const isAdmin = req.user?.role === 'admin'

        // IF NOT OR NOT THE ADMIN GTF
        if (!isOwner || !isAdmin) {
            return next(new AppError('You do not have permission to delete this review', 403));
        }

        res.status(200).json({
            status: 'success',
            data: null
        }
    )
})

export const updateReview = catchAsync( async (req: Request, res:Response, next: NextFunction) => {
    // CHECK TO SEE IF THE REVIEW IS AVAILABLE
    const review = await Review.findById(req.params.id)

    if (!review) {
        return next(new AppError('No review found with that ID', 404));
    }

    const isOwner = review.user?._id.toString() === req.user?.id;

    if (!isOwner) {
        return next(new AppError('You do not have permission to update this review', 403));
    }
        
    // BECAUSE OF THE ADMIN PERMISSION. THE ADMIN USER IS ALLOWED O EDIT ANY FIELD
    const doc = await Review.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
    })

    if (!doc) {
        new AppError('No document found with that ID', 404)
    }

    res.status(200).json({
        status: 'success',
        data: {
            doc
        }
    })
})

export const setProductUserIds = (req: Request, res: Response, next: NextFunction) => {
  // 1. Allow nested routes (Extract productId from req.params if not manually pass in req.body)
  if (!req.body.product) {
    req.body.product = req.params.productId;
  }

  // 2. Extract logged-in user ID from req.user (populated by the protect middleware)
  if (!req.body.user) {
    req.body.user = req.user?.id;
  }

  next();
};


export const getAllReview = getAll(Review)
export const getAReview = getOne(Review)
export const addReview = addNewReview(Review)