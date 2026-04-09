import { prisma } from '../../config/database';
import { generateTxnID } from '../../utils/id-generator';
import { PricingService } from '../pricing/pricing.service';
import { logger } from '../../utils/logger';

export class TransactionService {

  static async initiateTransaction(data: any) {
    // 1. Retrieve & validate token
    const token = await prisma.harvestToken.findUnique({
      where: { token_id: data.tokenID },
      include: { farmer: true }
    });

    if (!token) throw new Error('Token not found');
    if (token.status !== 'VERIFIED') throw new Error(`Token invalid status: ${token.status}. Must be VERIFIED.`);

    // 2. Fetch Pricing
    const priceRange = await PricingService.getPriceRange(token.crop, token.district);

    // 3. Validation Logic
    let validationStatus = 'APPROVED';
    let blockReason = null;

    if (data.pricePerQuintal < priceRange.minAllowed) {
      validationStatus = 'BLOCKED';
      blockReason = `Price ₹${data.pricePerQuintal} is below allowed MSP/Min of ₹${priceRange.minAllowed.toFixed(2)}`;
    } else if (data.pricePerQuintal > priceRange.maxAllowed) {
      validationStatus = 'FLAGGED';
      blockReason = `Price ₹${data.pricePerQuintal} exceeds allowed Max of ₹${priceRange.maxAllowed.toFixed(2)}`;
    }

    // 4. Calculations
    const totalAmount = (data.quantityKg / 100) * data.pricePerQuintal;
    const commissionAmt = (totalAmount * data.commission) / 100;
    const netFarmerAmount = totalAmount - commissionAmt;

    // 5. Generate TXN ID
    const year = new Date().getFullYear();
    const count = await prisma.mandiTransaction.count();
    const txnID = generateTxnID(year, count + 1);

    // 6. DB Storage in transaction
    const txn = await prisma.$transaction(async (tx) => {
      const transactionRecord = await tx.mandiTransaction.create({
        data: {
          txn_id: txnID,
          token_id: data.tokenID,
          farmer_id: data.farmerID,
          trader_id: data.traderID,
          mandi_id: data.mandiID,
          crop: token.crop,
          district: token.district,
          quantity_kg: data.quantityKg,
          price_per_quintal: data.pricePerQuintal,
          msp_at_time: priceRange.msp,
          mandi_avg_at_time: priceRange.mandiAvg,
          total_amount: totalAmount,
          commission_declared: data.commission,
          net_farmer_amount: netFarmerAmount,
          payment_mode: data.paymentMode,
          validation_status: validationStatus,
          block_reason: blockReason,
          timestamp: new Date(),
          location: token.location,
        }
      });

      if (validationStatus !== 'BLOCKED') {
        // Update token status to SOLD
        await tx.harvestToken.update({
          where: { token_id: token.token_id },
          data: { status: 'SOLD' }
        });
      }

      return transactionRecord;
    });

    // 7. Async Side Effects (Mocked)
    if (validationStatus === 'BLOCKED') {
      logger.warn(`[!] TRANSACTION BLOCKED: ${txnID}. Reason: ${blockReason}`);
      // await notificationQueue.add('MSP_ALERT_CALL', { farmerID: data.farmerID });
      // socket.to('gov-' + token.district).emit('transaction:blocked', txn);
    } else {
      logger.info(`[Blockchain] Calling CompleteTransaction for ${txnID}`);
      // await notificationQueue.add('PAYMENT_WA', { farmerID: data.farmerID, netAmount: netFarmerAmount });
      // socket.to('gov-' + token.district).emit('transaction:new', txn);
    }

    return {
      txn_id: txnID,
      validation_status: validationStatus,
      net_farmer_amount: netFarmerAmount,
      block_reason: blockReason
    };
  }

  static async priceCheck(crop: string, district: string) {
    return await PricingService.getPriceRange(crop, district);
  }

  static async getTransaction(txnID: string) {
    const txn = await prisma.mandiTransaction.findUnique({
      where: { txn_id: txnID },
      include: {
        farmer: { select: { name: true, district: true, trust_score: true } },
        harvest_token: { select: { verified_qty_kg: true, status: true, harvest_date: true } }
      }
    });

    if (!txn) throw new Error('Transaction not found');
    return txn;
  }

  static async getTraderTransactions(traderID: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [transactions, total] = await Promise.all([
      prisma.mandiTransaction.findMany({
        where: { trader_id: traderID },
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      prisma.mandiTransaction.count({ where: { trader_id: traderID } })
    ]);
    
    return { transactions, total, page, totalPages: Math.ceil(total / limit) };
  }
}
