import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';


const app = express()
app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN === '*' ? true : env.CLIENT_ORIGIN.split(',').map((item) => item.trim()), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
export default app;