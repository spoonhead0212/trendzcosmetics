import 'dotenv/config';
import express from 'express'
import morgan from 'morgan'
import productRouter from './routes/productRoutes'
import userRouter from './routes/userRoutes'
import reviewRouter from './routes/reviewRoutes'
import cartRouter from './routes/cartRoutes'
import addressRouter from './routes/addressRoutes'
import orderRouter from './routes/orderRoutes'
import paymentRouter from './routes/paymentRoutes'
import { globalErrorHandler } from './error/errorController'
import AppError from './error/appError'
import hpp from 'hpp'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import path from 'path'
import { handlePaystackWebhook } from './controller/paymentVerifyAndWebhook';

const app = express()

// Must come BEFORE express.json()
app.post(
  '/api/webhooks/paystack',
  express.raw({ type: 'application/json' }),
  handlePaystackWebhook
);

// ENABLE COOKIE PARSING
app.use(cookieParser())


// SECURITY
// app.use(helmet());
app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// CONFIGURE CORS FOR CREDENTIALS
app.use(
    cors({
    origin: 'http://localhost:3000', // Your Next.js frontend URL
    credentials: true, // Allows cookies to travel across origins
  })
)

// RATE LIMITING. LIMIT REQUEST SENT BY A SINGLE USER
const limiter = rateLimit({
    max: 1000,
	  windowMs: 60 * 60 * 1000, 
    message: "Too many requests from this IP, please try again in hour"
})

app.use(limiter)

app.set('query parser', 'extended')

// EXPRESS READING DATA FROM BODY INTO REQ.BODY
app.use(express.json({limit: '10kb'}))

app.use(
  express.static(
    path.join(__dirname, "../public")
  )
);

// SANITIZE HTTP. ONLY ALLOW THE WHITE LISTED FIELDS TO USE DOUBLE VALUE [ARRAY] IF NOT USE THE LAST ONE AS A STRING
app.use(hpp({
    whitelist: [
        'price',
        'category',
        'ratingsQuantity',
        'ratingsAverage'
    ]
}));

// REQUEST DETAILS
app.use(morgan('dev'))

// ROUTES
app.use('/api/products', productRouter)
app.use('/api/user', userRouter)
app.use('/api/review', reviewRouter)
app.use('/api/cart', cartRouter)
app.use('/api/address', addressRouter);
app.use('/api/orders', orderRouter);
app.use('/api/payments', paymentRouter);

// ROUTE ERROR
app.use((req, res, next) => {
    next(new AppError( `Cant find ${req.originalUrl} on this server 💩`, 404))
})

app.use(globalErrorHandler)

export default app