import AppError from "./appError.js";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Error as MongooseError } from 'mongoose'

interface MongoError extends Error {
    code: number
    errorResponse: {
        errmsg: string
    }
}

type ErrorTypes = AppError | MongooseError.CastError | MongooseError.ValidationError | MongoError

// WRONG GET TOUR ID
const handleCastErrorDB = (err: MongooseError.CastError) => {
    const message = `invalid ${err.path}: ${err.value}.`
    return new AppError(message, 400)
}

const handleDuplicateFieldsDB = (err: MongoError) => {
    const value = err.errorResponse.errmsg.match(/(["'])(\\?.)*?\1/)?.[0]
    const message = `Duplicate field value ${value}.`
    return new AppError(message, 400)
}

const handleValidationErrorDB = (err: MongooseError.ValidationError) => {
    const errors = Object.values(err.errors).map(el => el.message)
    const message = `Invalid input data ${errors.join('. ')}.`
    return new AppError(message, 400)
}

const handleJWTError = (err: jwt.JsonWebTokenError) => {
    return new AppError('Invalid token. Please login again', 401)
}

const handleJWTExpiredError = (err: jwt.TokenExpiredError) => {
    return new AppError('Your token has expired. Please login again', 401)
}

const sendErrorDev = (err: AppError, res: Response) => {
    console.log('We have a dev error', err, err.statusCode);
    
    res.status(err.statusCode).json({
        status: err.status,
        error: err,
        message: err.message,
        stack: err.stack
    })
}

const sendErrorProd = (err: AppError, res: Response) => {
    if (err.isOperational) {
        console.log('operational');
        res.status(err.statusCode).json({
            status: err.status,
            message: err.message
        })
    } else {
        console.error('ERROR 😲', err);
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong'
        })
    }
    // programming error or other unknown error: dont leak error details
}


export const globalErrorHandler = (err: AppError, req: Request, res:Response, next: NextFunction) => {
    console.log("INSIDE GLOBAL ERROR", err);

    err.statusCode = err.statusCode || 500
    err.status = err.status || 'error'
    
    if (process.env.NODE_ENV?.trim() === 'development') {
        console.log('Development ⛏️');
        sendErrorDev(err, res)
    } else if(process.env.NODE_ENV === 'production'){
        console.log('Production ⚙️');
        let error: ErrorTypes = { ...err, name: err.name, code: err.code } as AppError;
        
        if (error.name === 'CastError') {
            error = handleCastErrorDB(error as unknown as MongooseError.CastError)
        } else if ((error as unknown as MongoError).code === 11000) {
            error = handleDuplicateFieldsDB(error as unknown as MongoError)
        } else if (error.name === 'ValidationError') {
            error = handleValidationErrorDB(error as unknown as MongooseError.ValidationError)
        } else if (error.name === 'JsonWebTokenError') {
            error = handleJWTError(error as unknown as jwt.JsonWebTokenError)
        } else if (error.name === 'TokenExpiredError') {
            error = handleJWTExpiredError(error as unknown as jwt.TokenExpiredError)
        }
        sendErrorProd(error, res)
    }
}