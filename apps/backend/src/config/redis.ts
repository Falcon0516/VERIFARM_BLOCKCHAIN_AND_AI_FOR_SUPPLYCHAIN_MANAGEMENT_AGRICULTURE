import { Redis } from 'ioredis';
import { logger } from '../utils/logger';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: 5,
  retryStrategy(times) {
    if (times > 5) {
      logger.error(`Redis connection failed after 5 retries. Aborting...`);
      return null; // Stop retrying
    }
    const delay = Math.min(times * 1000, 3000);
    logger.warn(`Redis connection retry ${times} in ${delay}ms...`);
    return delay;
  },
});

redis.on('connect', () => {
  logger.info('🟢 Connected to Redis cache.');
});

redis.on('error', (err) => {
  logger.error('🔴 Redis connection error:', err);
});
