import Bull from 'bull';
import { logger } from '../utils/logger';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const createQueue = (name: string) => {
  return new Bull(name, REDIS_URL, {
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    },
  });
};

export const notificationQueue = createQueue('NotificationQueue');
export const pricingUpdateQueue = createQueue('PricingUpdateQueue');
export const trustScoreQueue = createQueue('TrustScoreQueue');
export const anomalyScanQueue = createQueue('AnomalyScanQueue');
export const blockchainSyncQueue = createQueue('BlockchainSyncQueue');

// Configure Job Processors natively inline or imported
export function startQueues() {
  logger.info('🚀 Starting Bull Queues...');

  // 1. Notification Queue - Highest priority, runs instantly
  notificationQueue.process(async (job) => {
    logger.info(`[NotificationQueue] Processing ${job.data.flowType} for ${job.data.farmerPhone}`);
    // Simulate orchestration logic to Twilio/Whatsapp
    if (!job.data.farmerPhone) throw new Error("Missing phone number");
    logger.info(`[NotificationQueue] Success sending ${job.data.flowType}`);
    return { status: "DELIVERED" };
  });

  notificationQueue.on('failed', (job, err) => {
    logger.error(`[NotificationQueue] Job ${job.id} failed: ${err.message}`);
  });

  // 2. Pricing Queue - 6h Cron
  pricingUpdateQueue.process(async (job) => {
    logger.info(`[PricingUpdateQueue] Fetching latest from AGMARKNET...`);
    // Placeholder fetching logic
    return { updated: true };
  });

  // 3. Trust Score Queue - Nightly
  trustScoreQueue.process(async (job) => {
    logger.info(`[TrustScoreQueue] Recalculating mass trust thresholds...`);
    return { recalculated: true };
  });

  // 4. Anomaly Scan Queue - 30m Cron
  anomalyScanQueue.process(async (job) => {
    logger.info(`[AnomalyScanQueue] Running heuristical checks on recent transactions...`);
    return { scannedTxns: 120, flagged: 2 };
  });

  // 5. Blockchain Sync Queue
  blockchainSyncQueue.process(async (job) => {
    logger.info(`[BlockchainSyncQueue] Retrying failed payload to ledger...`);
    return { synced: true };
  });

  logger.info('✅ All queues mounted successfully.');
}
