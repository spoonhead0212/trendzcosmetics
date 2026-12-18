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

console.log('ENV VAR', process.env.FRONTEND_URL);
// CORS — must be first so preflight OPTIONS requests aren't blocked by anything below
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'https://trendzcosmetics-7t6i.vercel.app',
  'http://localhost:3000',
].filter(Boolean) as string[];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Render sits behind a proxy. Needed for secure cookies and real client IPs (rate limiter)
app.set('trust proxy', 1)

// Must come BEFORE express.json()
app.post(
  '/api/webhooks/paystack',
  express.raw({ type: 'application/json' }),
  handlePaystackWebhook
);

app.use(cookieParser())

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)

const limiter = rateLimit({
  max: 1000,
  windowMs: 60 * 60 * 1000,
  message: 'Too many requests from this IP, please try again in hour',
})
app.use(limiter)

app.set('query parser', 'extended')

app.use(express.json({ limit: '10kb' }))

app.use(express.static(path.join(__dirname, '../public')))

app.use(hpp({
  whitelist: ['price', 'category', 'ratingsQuantity', 'ratingsAverage'],
}))

// Only log in development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

app.get("/", (_req, res) => {
  res.status(200).json({ status: "ok", message: "API is running" });
});

app.use('/api/products', productRouter)
app.use('/api/user', userRouter)
app.use('/api/review', reviewRouter)
app.use('/api/cart', cartRouter)
app.use('/api/address', addressRouter)
app.use('/api/orders', orderRouter)
app.use('/api/payments', paymentRouter)

app.use((req, _, next) => {
  next(new AppError(`Cant find ${req.originalUrl} on this server 💩`, 404))
})

app.use(globalErrorHandler)

export default app