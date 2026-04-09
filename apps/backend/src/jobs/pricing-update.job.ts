import Bull from 'bull';
import { prisma } from '../config/database';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

// Job Queue for Pricing
const pricingQueue = new Bull('pricing-update', process.env.REDIS_URL || 'redis://localhost:6379');

pricingQueue.process(async (job) => {
  logger.info('Running Pricing Update Job...');
  
  // Fake AgmarkNet & eNAM calls
  // In reality: Fetch data via axios -> update PostgreSQL PricingCache -> invalidate Redis
  const crops = ['Ragi', 'Tomato', 'Turmeric', 'Rice', 'Mango'];
  const districts = ['Tumkur', 'Bangalore', 'Mysore', 'Hubli', 'Mandya', 'Kolar'];

  const mspValues: Record<string, number> = {
    Ragi: 4290,
    Rice: 2183,
    Turmeric: 7000,
  };

  const dbEntries = [];

  for (const crop of crops) {
    // 1. Update MSP (if exists)
    if (mspValues[crop]) {
      dbEntries.push({
        crop,
        price_type: 'MSP',
        price: mspValues[crop],
        unit: 'per_quintal',
        source: 'AGMARKNET_API',
        valid_from: new Date(),
        valid_until: new Date(Date.now() + 24 * 3600 * 1000)
      });
      // Clear redis
      await redis.del(`pricing:msp:${crop.toLowerCase()}`);
    }

    // 2. Update Mandi Average
    for (const district of districts) {
      // Dummy random fluctuations +/- 15%
      const baseMsp = mspValues[crop] || 2000;
      const variation = (Math.random() * 0.3) - 0.15; // -15% to +15%
      const mockAvg = Math.floor(baseMsp * (1 + variation));
      
      dbEntries.push({
        crop,
        district,
        price_type: 'MANDI_AVG',
        price: mockAvg,
        unit: 'per_quintal',
        source: 'ENAM_API',
        valid_from: new Date(),
        valid_until: new Date(Date.now() + 24 * 3600 * 1000)
      });
      // Clear Redis
      await redis.del(`pricing:avg:${crop.toLowerCase()}:${district.toLowerCase()}`);
      await redis.del(`pricing:range:${crop.toLowerCase()}:${district.toLowerCase()}`);
    }
  }

  // Batch insert into db
  await prisma.pricingCache.createMany({
    data: dbEntries
  });

  logger.info(`Pricing updated: ${new Date().toISOString()}`);
});

// Run every 6 hours
export const startPricingJob = () => {
  pricingQueue.add({}, { repeat: { cron: '0 */6 * * *' } });
  logger.info('Pricing Update Job scheduled (every 6 hours).');
};
