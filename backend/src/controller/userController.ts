import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../error/catchAsync";
import AppError from "../error/appError";
import User from "../models/userModel";
import { deleteOne, getAll, getOne, searchUsers, updateOne} from "./handlerFactory";
import { filterObj } from "../helperFunc/func";



export const getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user

    if (!user) {
        return next(new AppError('You are logged out, please log back in', 403))
    }

    res.status(200).json({
        status: 'success',
        user
    })
})

// export const getMe = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
//     const user = req.user;

//     if (!user) {
//         res.status(200).json({
//             status: 'success',
//             data: {
//                 user: null,
//             },
//         });

//         return;
//     }

//     res.status(200).json({
//         status: 'success',
//         data: {
//             user,
//         },
//     });
// });

export const updateProfile = catchAsync(async(req: Request,  res: Response, next: NextFunction) => {
    
    // 1. CHECK IF THEY TAMPER WITH THIS FIELDS
    const {password, passwordConfirm} = req.body

    if (password || passwordConfirm) {
        return next(new AppError('This route is not for password update. Please use /updatepassword.', 400))
    }

    const filteredFields = filterObj(req.body, 'name', 'email')

    // Lets find the user and update
    const user = await User.findByIdAndUpdate(req.user?.id, filteredFields, {
        returnDocument: 'after',
        runValidators: true
    })

    res.status(200).json({
        status: "success",
        data: {
            user
        }
    })
})

export const deleteMe = catchAsync(async(req: Request, res: Response, next: NextFunction) => {

    await User.findByIdAndUpdate(req.user?.id, {active: false})

    res.status(201).json({
        status: 'success',
        data: null
    })
})

export const getAllUser = getAll(User)
export const findUsers = searchUsers(User)
export const updateUser = updateOne(
  User,
  "name",
  "email",
  "role"
);
export const deleteUser = deleteOne(User)
export const getUser = getOne(User, {path: 'reviews'})