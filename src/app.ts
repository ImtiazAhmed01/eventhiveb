import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import authRoutes from './modules/auth/auth.routes'
import bookingRoutes from './modules/booking/booking.routes';


const app = express()
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN === '*' ? true : env.CLIENT_ORIGIN.split(',').map((item) => item.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.get('/health', (_req, res) => res.status(200).json({ success: true, message: 'API is healthy', data: { status: 'ok' } }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/bookings', bookingRoutes);

export default app;