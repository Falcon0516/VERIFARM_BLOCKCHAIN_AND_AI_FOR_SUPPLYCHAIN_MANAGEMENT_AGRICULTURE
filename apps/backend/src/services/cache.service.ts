import { redis } from '../config/redis';
import { logger } from '../utils/logger';

export interface PriceRange {
  min: number;
  max: number;
}

export interface DashboardStats {
  totalFarmers: number;
  totalTransactions: number;
  activeAnomalies: number;
}

export class CacheService {
  // Pricing Cache (TTL: 6 hours)
  private static readonly PRICING_TTL = 21600;

  static async cacheMSP(crop: string, price: number): Promise<void> {
    const key = `pricing:msp:${crop.toLowerCase()}`;
    await redis.set(key, price.toString(), 'EX', this.PRICING_TTL);
  }

  static async getCachedMSP(crop: string): Promise<number | null> {
    const val = await redis.get(`pricing:msp:${crop.toLowerCase()}`);
    return val ? parseFloat(val) : null;
  }

  static async cacheMandiAvg(crop: string, district: string, price: number): Promise<void> {
    const key = `pricing:avg:${crop.toLowerCase()}:${district.toLowerCase()}`;
    await redis.set(key, price.toString(), 'EX', this.PRICING_TTL);
  }

  static async getCachedMandiAvg(crop: string, district: string): Promise<number | null> {
    const val = await redis.get(`pricing:avg:${crop.toLowerCase()}:${district.toLowerCase()}`);
    return val ? parseFloat(val) : null;
  }

  static async cachePriceRange(crop: string, district: string, range: PriceRange): Promise<void> {
    const key = `pricing:range:${crop.toLowerCase()}:${district.toLowerCase()}`;
    await redis.set(key, JSON.stringify(range), 'EX', this.PRICING_TTL);
  }

  static async getCachedPriceRange(crop: string, district: string): Promise<PriceRange | null> {
    const val = await redis.get(`pricing:range:${crop.toLowerCase()}:${district.toLowerCase()}`);
    return val ? JSON.parse(val) : null;
  }

  // Entity Cache (TTL: 1 hour)
  private static readonly ENTITY_TTL = 3600;

  static async cacheFarmer(farmerID: string, farmer: any): Promise<void> {
    await redis.set(`entity:farmer:${farmerID}`, JSON.stringify(farmer), 'EX', this.ENTITY_TTL);
  }

  static async getCachedFarmer(farmerID: string): Promise<any | null> {
    const val = await redis.get(`entity:farmer:${farmerID}`);
    return val ? JSON.parse(val) : null;
  }

  static async invalidateFarmer(farmerID: string): Promise<void> {
    await redis.del(`entity:farmer:${farmerID}`);
  }

  // Token Cache (TTL: 30 minutes)
  private static readonly TOKEN_TTL = 1800;

  static async cacheToken(tokenID: string, token: any): Promise<void> {
    await redis.set(`token:harvest:${tokenID}`, JSON.stringify(token), 'EX', this.TOKEN_TTL);
  }

  static async getCachedToken(tokenID: string): Promise<any | null> {
    const val = await redis.get(`token:harvest:${tokenID}`);
    return val ? JSON.parse(val) : null;
  }

  static async invalidateToken(tokenID: string): Promise<void> {
    await redis.del(`token:harvest:${tokenID}`);
  }

  // Session & OTP
  static async storeOTP(phone: string, hashedOTP: string, ttlSeconds: number = 300): Promise<void> {
    await redis.set(`otp:${phone}`, hashedOTP, 'EX', ttlSeconds);
  }

  static async getOTP(phone: string): Promise<string | null> {
    return await redis.get(`otp:${phone}`);
  }

  static async deleteOTP(phone: string): Promise<void> {
    await redis.del(`otp:${phone}`);
  }

  // Dashboard Stats (TTL: 5 minutes)
  static async cacheDashboardStats(stats: DashboardStats): Promise<void> {
    await redis.set(`stats:dashboard`, JSON.stringify(stats), 'EX', 300);
  }

  static async getCachedDashboardStats(): Promise<DashboardStats | null> {
    const val = await redis.get(`stats:dashboard`);
    return val ? JSON.parse(val) : null;
  }
}
