import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { Prisma } from '@prisma/client';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`[Error] ${err.name}: ${err.message}`, { stack: err.stack, path: req.path });

  // Prisma Handling
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, error: 'A record with this unique identifier already exists.' });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, error: 'Record not found.' });
    }
    return res.status(400).json({ success: false, error: 'Database conflict error.', code: err.code });
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};
