import { prisma } from '../../config/database';
import { generateFarmerID } from '../../utils/id-generator';
import { hashSHA256 } from '../../utils/crypto';
import { FarmerContract } from '../../blockchain/contracts/farmer.contract';
import { CacheService } from '../../services/cache.service';
import { logger } from '../../utils/logger';

export class FarmerService {

  static async registerFarmer(data: any): Promise<{ farmer_id: string; message: string }> {
    const farmerID = generateFarmerID(data.district);
    
    // Generate simple mock wallet address
    const walletAddress = '0x' + hashSHA256(farmerID).substring(0, 40);
    const mobileHash = hashSHA256(data.phone, process.env.PHONE_SALT || 'phone_salt');

    // 1. Transaction in PostgreSQL
    const farmer = await prisma.$transaction(async (tx) => {
      const newFarmer = await tx.farmer.create({
        data: {
          farmer_id: farmerID,
          aadhaar_hash: data.aadhaarHash,
          name: data.name,
          mobile_hash: mobileHash,
          farm_location: `${data.village}, ${data.taluk}, ${data.district}`,
          district: data.district,
          taluk: data.taluk,
          village: data.village,
          survey_number: data.surveyNumber,
          crop_types: data.cropTypes,
          wallet_address: walletAddress,
          bank_account_ref: data.bankAccountRef,
          taluk_office: data.talukOffice,
          registration_date: new Date(),
          status: 'ACTIVE',
        }
      });

      // Also create User record with FARMER role
      await tx.user.create({
        data: {
          phone: data.phone,
          phone_hash: mobileHash,
          role: 'FARMER',
          entity_id: farmerID,
          name: data.name,
          district: data.district,
          taluk: data.taluk,
        }
      });

      return newFarmer;
    });

    try {
      // 2. Blockchain submission
      await FarmerContract.registerFarmer({
        farmerID,
        aadhaarHash: data.aadhaarHash,
        farmLocation: farmer.farm_location,
        surveyNumber: data.surveyNumber,
        cropTypes: data.cropTypes,
        walletAddress,
        talukOffice: data.talukOffice,
        district: data.district,
        taluk: data.taluk,
        village: data.village,
        bankAccount: data.bankAccountRef,
        mobileHash
      });

      await prisma.farmer.update({
        where: { farmer_id: farmerID },
        data: { blockchain_synced: true }
      });
    } catch (error) {
       logger.error(`Blockchain sync failed for Farmer ${farmerID}`, error);
       // We can queue it for retry later
    }

    // 3. Initialize Trust Score (Mock call for now)
    // await TrustScoreChaincode.InitializeScore(farmerID);
    
    // 4. Notification Job
    // await notificationQueue.add('PASSPORT_CALL', { farmerID, phone: data.phone });

    return { farmer_id: farmerID, message: 'Registration successful' };
  }

  static async getFarmerProfile(farmerID: string) {
    let farmer = await CacheService.getCachedFarmer(farmerID);
    if (!farmer) {
      farmer = await prisma.farmer.findUnique({
        where: { farmer_id: farmerID },
        select: {
          id: true,
          farmer_id: true,
          name: true,
          farm_location: true,
          district: true,
          taluk: true,
          village: true,
          survey_number: true,
          crop_types: true,
          wallet_address: true,
          taluk_office: true,
          registration_date: true,
          trust_score: true,
          trust_badge: true,
          status: true,
          blockchain_synced: true,
          created_at: true,
        }
      });
      if (!farmer) throw new Error('Farmer not found');
      await CacheService.cacheFarmer(farmerID, farmer);
    }
    return farmer;
  }

  static async getTokens(farmerID: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [tokens, total] = await Promise.all([
      prisma.harvestToken.findMany({
        where: { farmer_id: farmerID },
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.harvestToken.count({ where: { farmer_id: farmerID } })
    ]);
    return { tokens, total, page, totalPages: Math.ceil(total / limit) };
  }

  static async getTransactions(farmerID: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [transactions, total] = await Promise.all([
      prisma.mandiTransaction.findMany({
        where: { farmer_id: farmerID },
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      prisma.mandiTransaction.count({ where: { farmer_id: farmerID } })
    ]);
    return { transactions, total, page, totalPages: Math.ceil(total / limit) };
  }

  static async getTrustScore(farmerID: string) {
    // In real implementation: `await TrustScoreChaincode.GetScore(farmerID)`
    const farmer = await prisma.farmer.findUnique({ where: { farmer_id: farmerID }, select: { trust_score: true, trust_badge: true } });
    if (!farmer) throw new Error('Farmer not found');
    
    // Mock History
    const history = [
      { eventType: 'INITIALIZATION', delta: 5.0, reason: 'System Genesis', timestamp: new Date(), reference: 'SYSTEM' }
    ];

    return { score: farmer.trust_score, badge: farmer.trust_badge, history };
  }

  static async search(filters: any) {
    const { district, taluk, crop, status, page = 1, limit = 10 } = filters;
    const skip = (Number(page) - 1) * Number(limit);
    
    const whereClause: any = {};
    if (district) whereClause.district = district;
    if (taluk) whereClause.taluk = taluk;
    if (status) whereClause.status = status;
    if (crop) whereClause.crop_types = { has: crop };

    const [farmers, total] = await Promise.all([
      prisma.farmer.findMany({
        where: whereClause,
        select: {
          farmer_id: true,
          name: true,
          district: true,
          taluk: true,
          trust_score: true,
          status: true,
          crop_types: true,
        },
        skip,
        take: Number(limit)
      }),
      prisma.farmer.count({ where: whereClause })
    ]);

    return { farmers, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) };
  }
}
