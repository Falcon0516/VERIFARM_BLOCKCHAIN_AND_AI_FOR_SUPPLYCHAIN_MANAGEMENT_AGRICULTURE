import { getNetwork } from './gateway';
import { logger } from '../utils/logger';
import { notificationQueue } from '../jobs/queues';
import { prisma } from '../config/database';

export async function setupFabricEventListeners() {
  const network = getNetwork();
  if (!network) {
    logger.warn('Cannot setup listeners: Fabric network strictly not connected.');
    return;
  }

  try {
    const contracts = [
      { name: 'mandi-transaction', instance: network.getContract('mandi-transaction') },
      { name: 'custody-transfer', instance: network.getContract('custody-transfer') },
      { name: 'processing', instance: network.getContract('processing') },
      { name: 'farmer-identity', instance: network.getContract('farmer-identity') }
    ];

    logger.info('🎧 Starting Channel Event Listeners...');

    // 1. Mandi Transaction Events
    const mandiContract = contracts.find(c => c.name === 'mandi-transaction')?.instance;
    if (mandiContract) {
      await mandiContract.addContractListener(async (event: any) => {
        try {
          if (!event.payload) return;
          const payload = JSON.parse(event.payload.toString('utf8'));
          logger.info(`[FABRIC_EVENT] ${event.eventName} received`);

          if (event.eventName === 'BELOW_MSP_ALERT') {
            // High severity notification via Call to farmer + DB persistence
            await notificationQueue.add({
              flowType: 'MSP_ALERT_CALL',
              farmerID: payload.farmer_id,
              data: payload,
            });

            await prisma.anomalyFlag.create({
              data: {
                flag_id: `FLAG-MSP-${Date.now()}`,
                type: 'BELOW_MSP_PATTERN',
                entity_id: payload.trader_id,
                entity_type: 'TRADER',
                severity: 'CRITICAL',
                detail: `Price ${payload.price} is natively blocked via chaincode below MSP ${payload.msp}.`,
                recommended_action: 'Perform immediate physical inspection.'
              }
            });
            logger.warn(`Anomaly flagged for Tracer: ${payload.trader_id}`);
          }

          if (event.eventName === 'TRANSACTION_COMPLETE') {
            await notificationQueue.add({
              flowType: 'PAYMENT_WA',
              farmerID: payload.farmer_id,
              data: payload,
            });
          }
        } catch(e: any) {
          logger.error(`Error processing mandi event: ${e.message}`);
        }
      });
    }

    // 2. Transporter Exceptions
    const custodyContract = contracts.find(c => c.name === 'custody-transfer')?.instance;
    if (custodyContract) {
      await custodyContract.addContractListener(async (event: any) => {
        try {
          if (!event.payload) return;
          const payload = JSON.parse(event.payload.toString('utf8'));

          if (event.eventName === 'ROUTE_DEVIATION') {
            await prisma.anomalyFlag.create({
              data: {
                flag_id: `FLAG-RTE-${Date.now()}`,
                type: 'ROUTE_DEVIATION',
                entity_id: payload.transporter_id,
                entity_type: 'TRANSPORTER',
                severity: 'HIGH',
                detail: `Geospatial Haversine calculation blocked transporter deviation of ${payload.deviation_km}km.`,
                recommended_action: 'Deduct Trust Score permanently.'
              }
            });
          }
        } catch(e: any) {
           logger.error(`Error processing custody event: ${e.message}`);
        }
      });
    }
    
    logger.info('✅ Event Listeners established.');
  } catch (error) {
    logger.error('Error binding contract listeners:', error);
  }
}
