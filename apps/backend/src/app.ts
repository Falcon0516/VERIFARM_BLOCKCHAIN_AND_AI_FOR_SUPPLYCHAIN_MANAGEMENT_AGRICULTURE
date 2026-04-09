import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { publicRateLimiter } from './middleware/rate-limit.middleware';
import { errorHandler } from './middleware/error.middleware';
import { logger } from './utils/logger';

export const app: Express = express();

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
}));

// Parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Base Rate Limiting for all API routes
app.use('/api', publicRateLimiter);

// Health Check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', timestamp: new Date(), service: 'verifarm-backend' });
});

import authRoutes from './modules/auth/auth.routes';
import farmerRoutes from './modules/farmer/farmer.routes';
import harvestRoutes from './modules/harvest/harvest.routes';
import transactionRoutes from './modules/transaction/transaction.routes';
import transportRoutes from './modules/transport/transport.routes';
import processingRoutes from './modules/processing/processing.routes';
import retailRoutes from './modules/retail/retail.routes';
import publicRoutes from './modules/public/public.routes';
import govRoutes from './modules/gov/gov.routes';
import pricingRoutes from './modules/pricing/pricing.routes';
import trustRoutes from './modules/trust/trust.routes';
import twimlRoutes from './modules/notification/twiml.routes';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/farmer', farmerRoutes);
app.use('/api/v1/harvest', harvestRoutes);
app.use('/api/v1/transaction', transactionRoutes);
app.use('/api/v1/transport', transportRoutes);
app.use('/api/v1/processing', processingRoutes);
app.use('/api/v1/retail', retailRoutes);
app.use('/api/v1/public', publicRoutes);
app.use('/api/v1/gov', govRoutes);
app.use('/api/v1/pricing', pricingRoutes);
app.use('/api/v1/trust', trustRoutes);
app.use('/api/v1/twiml', twimlRoutes);
// 404 handler
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// Global Error Handler must be the last middleware
app.use(errorHandler as express.ErrorRequestHandler);
