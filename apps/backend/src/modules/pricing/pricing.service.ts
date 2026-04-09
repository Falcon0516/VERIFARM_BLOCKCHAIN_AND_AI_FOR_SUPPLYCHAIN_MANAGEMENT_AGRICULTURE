import { CROP_CODES, DISTRICT_CODES } from '../../utils/id-generator';
import { CacheService } from '../../services/cache.service';
import { prisma } from '../../config/database';
import { logger } from '../../utils/logger';

// Hardcoded MSP Values for 2024-25 as fallback
const HARDCODED_MSP: Record<string, number> = {
  Ragi: 4290,
  Rice: 2183,
  Turmeric: 7000,
  // Tomato and Mango have no established MSP
};

export class PricingService {

  static async getMsp(crop: string) {
    // 1. Check Redis cache
    const cachedPrice = await CacheService.getCachedMSP(crop);
    if (cachedPrice) {
      return { crop, msp: cachedPrice, unit: 'per_quintal', valid_from: new Date(), valid_until: new Date(Date.now() + 6 * 3600 * 1000) };
    }

    // 2. Check Database latest entry
    const dbPrice = await prisma.pricingCache.findFirst({
      where: { crop, price_type: 'MSP', valid_until: { gte: new Date() } },
      orderBy: { created_at: 'desc' }
    });

    if (dbPrice) {
      await CacheService.cacheMSP(crop, dbPrice.price);
      return { crop, msp: dbPrice.price, unit: dbPrice.unit, valid_from: dbPrice.valid_from, valid_until: dbPrice.valid_until };
    }

    // 3. Fallback to hardcoded
    const fallbackPrice = HARDCODED_MSP[crop] || 0;
    
    // Save fallback to DB so job updates it later
    const newDbPrice = await prisma.pricingCache.create({
      data: {
        crop,
        price_type: 'MSP',
        price: fallbackPrice,
        unit: 'per_quintal',
        source: 'MANUAL',
        valid_from: new Date(),
        valid_until: new Date(Date.now() + 24 * 3600 * 1000)
      }
    });

    await CacheService.cacheMSP(crop, fallbackPrice);
    logger.warn(`Agmarknet unavailable for MSP — using simple fallback for ${crop}`);

    return { crop, msp: newDbPrice.price, unit: newDbPrice.unit, valid_from: newDbPrice.valid_from, valid_until: newDbPrice.valid_until };
  }

  static async getMandi(crop: string, district: string) {
    const cachedAvg = await CacheService.getCachedMandiAvg(crop, district);
    if (cachedAvg) {
      // In a real scenario we might cache max and min as well in a consolidated object
      return { crop, district, mandi_avg: cachedAvg, mandi_min: cachedAvg * 0.9, mandi_max: cachedAvg * 1.1, unit: 'per_quintal' };
    }

    const dbPrice = await prisma.pricingCache.findFirst({
      where: { crop, district, price_type: 'MANDI_AVG', valid_until: { gte: new Date() } },
      orderBy: { created_at: 'desc' }
    });

    if (dbPrice) {
      await CacheService.cacheMandiAvg(crop, district, dbPrice.price);
      return { 
        crop, district, mandi_avg: dbPrice.price, mandi_min: dbPrice.price * 0.9, mandi_max: dbPrice.price * 1.1, unit: dbPrice.unit,
        valid_from: dbPrice.valid_from, valid_until: dbPrice.valid_until
      };
    }

    // Fallback Mock Mandi Average
    const mspPrice = HARDCODED_MSP[crop] || 2000;
    const mockMandiAvg = mspPrice * 1.05; // 5% above MSP generally

    await prisma.pricingCache.create({
      data: {
        crop,
        district,
        price_type: 'MANDI_AVG',
        price: mockMandiAvg,
        unit: 'per_quintal',
        source: 'MANUAL',
        valid_from: new Date(),
        valid_until: new Date(Date.now() + 24 * 3600 * 1000)
      }
    });

    await CacheService.cacheMandiAvg(crop, district, mockMandiAvg);
    logger.warn(`eNAM unavailable for Mandi prices — using simple fallback for ${crop} in ${district}`);

    return { 
      crop, district, mandi_avg: mockMandiAvg, mandi_min: mockMandiAvg * 0.9, mandi_max: mockMandiAvg * 1.1, unit: 'per_quintal',
      valid_from: new Date(), valid_until: new Date(Date.now() + 24 * 3600 * 1000)
    };
  }

  static async getPriceRange(crop: string, district: string) {
    const cachedRange = await CacheService.getCachedPriceRange(crop, district);
    if (cachedRange) {
      const mspData = await this.getMsp(crop);
      const mandiData = await this.getMandi(crop, district);
      return { msp: mspData.msp, mandiAvg: mandiData.mandi_avg, minAllowed: cachedRange.min, maxAllowed: cachedRange.max, currency: 'INR', unit: 'per_quintal' };
    }

    const mspData = await this.getMsp(crop);
    const mandiData = await this.getMandi(crop, district);

    let minAllowed = 0;
    let maxAllowed = 0;

    // Based on requirements logic:
    if (['Ragi', 'Rice', 'Turmeric'].includes(crop)) {
      minAllowed = mspData.msp;
      maxAllowed = mandiData.mandi_avg * 1.10;
    } else {
      // Tomato, Mango
      minAllowed = mandiData.mandi_avg * 0.85;
      maxAllowed = mandiData.mandi_avg * 1.15;
    }

    await CacheService.cachePriceRange(crop, district, { min: minAllowed, max: maxAllowed });

    return { msp: mspData.msp, mandiAvg: mandiData.mandi_avg, minAllowed, maxAllowed, currency: 'INR', unit: 'per_quintal' };
  }
}
