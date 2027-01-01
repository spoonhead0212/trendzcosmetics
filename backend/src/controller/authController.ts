import { CookieOptions, NextFunction, Request, Response } from "express";
import { catchAsync } from "../error/catchAsync";
import User, { IUser } from "../models/userModel";
import AppError from "../error/appError";
import jwt from 'jsonwebtoken'
import { sendEmail } from "../utils/resetPasswordMail";
import crypto from 'crypto'

declare global {
    namespace Express {
        interface Request {
            user?: IUser
        }
    }
}

// THIS FUNCTION IS USED TO GENERATE A TOKEN WHEN A USER SIGNS IN
const signToken = (id: string, role: string) => {

    // COLLECT JWT SECRET AND EXPIRY DATE
    const SECRET = process.env.JWT_SECRET;
    const EXPIRES_IN = process.env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'];

    // CHECK IF SECRET AND DATE ARE AVAILABLE THROW AN ERROR IF NOT
    if (!SECRET || !EXPIRES_IN) {
        throw new Error('jwt secret and expiration date in unavailable')
    }

    // GENERATE SIGN TOKEN
    return jwt.sign({ id, role }, SECRET, {
        expiresIn: EXPIRES_IN!
    })
}

// THIS FUNCTION IS USED TO SIGNINTOKEN AND SEND BACK RESPONSE SO YOU WILL SEE IT ALOT INSIDE THE CONTROLLER FUNCTIONS
const createSendToken = (user: IUser, statusCode: number, res: Response) => {
  const token = signToken(user._id.toString(), user.role.toString());

  const isProduction = process.env.NODE_ENV === 'production';

  const cookieOptions: CookieOptions = {
    expires: new Date(
      Date.now() + Number(process.env.JWT_COOKIES_EXPIRES_IN) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: isProduction,                    // HTTPS only in production
    sameSite: isProduction ? 'none' : 'lax', // cross-site in prod, lax locally
  };

  res.cookie('jwt', token, cookieOptions);

  // Hide the password in the response
  user.password = undefined as unknown as string;

  res.status(statusCode).json({
    status: 'success',
    token,
    user,
  });
};

export const protect = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
    let token 
    // 1. GET TOKEN FROM AUTHORIZATION (BEAReR TOKEN)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.jwt) {
        token = req.cookies.jwt
    }
    
    if (!token) {
        return next(new AppError('You are not logged in!', 401));
    }

    // 2. VERIFY TOKEN
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };

    // 3. Find current user in DB
    const currentUser = await User.findById(decoded.id);
    if (!currentUser) {
        return next(new AppError('The user belonging to this token no longer exists.', 401));
    }
    
    // 4. ATTACH USER TO REQUEST OBJECT HERE 👈
    req.user = currentUser;

    next();
})

export const getSession = catchAsync(
  async (req: Request, res: Response): Promise<void> => {

    const token = req.cookies?.jwt;

    // USED THIS CAUSE I DONT WANT TO THROW AN ERROR WHEN NO ONE IS LOGGED IN
    if (!token) {
      res.status(200).json({ status: 'success', data: { user: null } });
      return;
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { id: string };
      const user = await User.findById(decoded.id);
      res.status(200).json({ status: 'success', data: { user } });
    } catch {
      res.status(200).json({ status: 'success', data: { user: null } });
    }
  }
);

export const restrictTo = (...roles: string[]) => {
    return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
        // 1. Safety check: make sure protect middleware ran
        if (!req.user) {
        return next(new AppError('You are not logged in. Please log in first.', 401));
        }

        // 2. Check if user's role is allowed
        if (!roles.includes(req.user.role)) {
        return next(new AppError('You do not have permission to perform this action', 403));
        }

        // 3. User is authorized -> continue to getAllUser
        next();
    })
}

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    
    //1. EXTRACT EMAIL AND PASSWORD FROM THE BODY
    const {email, password} = req.body

    // BE SURE THAT EMAIL AND PASSWORD ARE PRESENT
    if (!email || !password) {
        return next(new AppError('Please provide email and password!', 400));
    }

    //2. SINCE PASSWORD IS HIDDEN WE HAVE TO FORCE IT OUT BY USING THE .SELECT()
    const user = await User.findOne({email}).select('+password')

    // 3. SO IF USER IS NOT AVAILABLE
    if (!user) {
        return next(new AppError('Incorrect email or password', 404));
    }

    // COMPARE PROVIDED PASSWORD AND THE HASHED PASSWORD
    const isMatched = await user.comparePassword(password, user.password)

    // PASSWORD DOES NOT MATCH THEN THROW THIS ERROR
    if (!isMatched) {
        return next(new AppError('Incorrect email or password', 401));
    }
   
    createSendToken(user, 200, res)
})

export const logout = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0), // Expire immediately
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/', // Ensure path matches where cookie was set
  });

    res.status(200).json({
      status: 'success',
    });
  }
);

export const signUp = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    // COLLECT DATA FROM BODY
    const newUser = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        passwordConfirm: req.body.passwordConfirm, 
    })

    createSendToken(newUser, 200, res)
})

export const forgotPassword = catchAsync(async (req:Request, res:Response, next:NextFunction) => {

    // COLLECT USER'S EMAIL AND FETCH HIS DATA WITH IT
    const user = await User.findOne({email: req.body.email})

    // THROW ERROR IF YOU CANT FIND IT
    if (!user) {
        return next(new AppError('NO USER WITH THIS EMAIL ADDRESS', 404))
    }

    // GENERATE RANDOM RESET TOKEN
    const resetToken = user.createPasswordResetToken()

    // SAVE ALL THE CHANGES MADE TO THE FIELDS INSIDE THIS FUNCTION FROM THE createPasswordResetToken
    await user.save({validateBeforeSave: false})

    // CREATE A URL TO SEND TO USER'S MAIL TO RESET PASSWORD
    const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

    // MESSAGE TO MAIL TO USER
    const message =  `Forgot your password?, submit a patch request with your new password and password confirm to ${resetURL} \n If you didnt forget your password, please ignore this email`

    try {
        sendEmail({
            email: user.email,
            subject: 'Your password reset token (valid for just 10 minutes)',
            message
        })

        res.status(200).json({
            success: 'success',
            message: 'Token sent to email'
        })
    } catch (error) {
        user.passwordResetToken = undefined
        user.passwordResetExpires = undefined
        await user.save()
        return next(new AppError('There was an error sending email, please try again later', 500))
    }
})

export const resetPassword = catchAsync(async (req:Request, res:Response, next:NextFunction) => {

    // 1 COLLECT THE SENT TOKEN FROM REQUEST AND HASH IT
    const hashedToken = crypto
    .createHash('sha256')
    .update((req.params.token as string))
    .digest('hex')

    // 2. USE THE TOKEN TO FIND THE USER, AND ALSO SEE IF THE PASSWORD CHANGED IS GREATER THAN NOW
    const user = await User.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpires: {$gt: Date.now()}
    }) as IUser | null

    // 3. IF TOKEN HAS NOT EXPIRED AND THERE IS A USER SET NEW PASSWORD
    if(!user) {
        return next(new AppError('Token is invalid or expired', 400))
    }

    user.password = req.body.password as string
    user.passwordConfirm = req.body.passwordConfirm as string
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save()

    createSendToken(user, 200, res)
})

export const updatePassword = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
    // 1. FIND THE ACTIVE USER
    const activeUser = await User.findById(req.user?._id).select('+password')
    if (!activeUser) {
        return next(new AppError('User not found', 404))
    }

    // COMPARE CURRENT PASSWORD WITH THE HASHED
    if (!(await activeUser?.comparePassword(req.body.currentPassword, activeUser.password))) {
        return next(new AppError('Your current password is wrong', 401))
    }

    // CHANGE PASSWORD
    activeUser.password = req.body.password
    activeUser.passwordConfirm = req.body.passwordConfirm
    await activeUser?.save()  //REMEMBER TO SAVE NEW CHANGES

    createSendToken(activeUser, 200, res)
})


