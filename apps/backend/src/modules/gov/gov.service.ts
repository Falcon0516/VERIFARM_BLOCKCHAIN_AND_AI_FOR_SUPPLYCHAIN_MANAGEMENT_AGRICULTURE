import { prisma } from '../../config/database';
import { CacheService } from '../../services/cache.service';

export class GovService {

  static async getDashboardSummary(district?: string) {
    let stats = await CacheService.getCachedDashboardStats();
    if (stats && !district) return stats;

    const whereDistrict = district ? { district } : {};
    
    // Total Farmers
    const totalFarmers = await prisma.farmer.count({ where: whereDistrict });
    
    // Harvest Tokens
    const totalTokens = await prisma.harvestToken.count({ where: whereDistrict });

    // Transactions today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const totalTransactionsToday = await prisma.mandiTransaction.count({
      where: { ...whereDistrict, timestamp: { gte: startOfDay } }
    });

    // Anomalies
    const openAnomalies = await prisma.anomalyFlag.count({ where: { status: 'OPEN' } });

    const newStats = {
      total_registered_farmers: totalFarmers,
      total_harvest_tokens_this_season: totalTokens,
      total_transactions_today: totalTransactionsToday,
      open_anomaly_flags_count: openAnomalies,
      // Below MSP incidents (mock stat)
      below_msp_incidents_count: 5,
      farmers_by_crop: { 'Ragi': Math.floor(totalFarmers * 0.4), 'Tomato': Math.floor(totalFarmers * 0.3) },
      average_trust_score_by_district: 4.5
    };

    if (!district) {
      await CacheService.cacheDashboardStats(newStats as any);
    }
    
    return newStats;
  }

  static async getTransactions(filters: any) {
    const { district, crop, page = 1, limit = 10 } = filters;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (district) where.district = district;
    if (crop) where.crop = crop;

    const [transactions, total] = await Promise.all([
      prisma.mandiTransaction.findMany({ where, skip, take: Number(limit), orderBy: { timestamp: 'desc' } }),
      prisma.mandiTransaction.count({ where })
    ]);

    return { transactions, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) };
  }

  static async getFlags(filters: any) {
    const { type, severity, status, page = 1, limit = 10 } = filters;
    const skip = (Number(page) - 1) * Number(limit);

    const where: any = {};
    if (type) where.type = type;
    if (severity) where.severity = severity;
    if (status) where.status = status;

    const [flags, total] = await Promise.all([
      prisma.anomalyFlag.findMany({ where, skip, take: Number(limit), orderBy: { created_at: 'desc' } }),
      prisma.anomalyFlag.count({ where })
    ]);

    return { flags, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) };
  }

  static async updateFlag(flagId: string, status: string, notes: string, reviewerId: string) {
    return prisma.anomalyFlag.update({
      where: { flag_id: flagId },
      data: {
        status,
        reviewed_by: reviewerId,
        reviewed_at: new Date(),
        detail: notes // Append notes to details for simplicity
      }
    });
  }

  static async getSubsidyCheck(district?: string) {
    // Cross-reference logic (Mocked logic)
    const farmers = await prisma.farmer.findMany({ where: district ? { district } : {} });
    return {
      total_farmers: farmers.length,
      valid_claims: Math.floor(farmers.length * 0.95),
      flagged_duplicates: [],
    };
  }
}
