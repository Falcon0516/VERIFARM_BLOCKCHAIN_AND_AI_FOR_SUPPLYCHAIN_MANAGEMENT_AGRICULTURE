import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { hashSHA256 } from '../../utils/crypto';
import jwt from 'jsonwebtoken';
import { logger } from '../../utils/logger';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret';
const OTP_TTL = 300; // 5 minutes in seconds

export class AuthService {
  static async generateAndSendOTP(phone: string): Promise<void> {
    // Generate 6-digit OTP
    const otp = process.env.NODE_ENV === 'development' ? '123456' : Math.floor(100000 + Math.random() * 900000).toString();
    const salt = phone;
    const hashedOtp = hashSHA256(otp, salt);
    
    // Store in Redis using the phone as key
    const redisKey = `otp:${phone}`;
    await redis.setex(redisKey, OTP_TTL, hashedOtp);

    // TODO: Send OTP via Twilio SMS
    logger.info(`[Mock Twilio] Sent OTP ${otp} to phone ${phone}`);
  }

  static async verifyOTPAndLogin(phone: string, otp: string): Promise<{ needsRegistration: boolean; accessToken?: string; refreshToken?: string; user?: any }> {
    const redisKey = `otp:${phone}`;
    const storedHashedOtp = await redis.get(redisKey);

    if (!storedHashedOtp) {
      throw new Error('OTP expired or not requested');
    }

    const salt = phone;
    const inputHashedOtp = hashSHA256(otp, salt);

    if (inputHashedOtp !== storedHashedOtp) {
      throw new Error('Invalid OTP');
    }

    // OTP matched, cleanup Redis
    await redis.del(redisKey);

    const phoneHash = hashSHA256(phone, process.env.PHONE_SALT || 'phone_salt');
    const user = await prisma.user.findUnique({ where: { phone_hash: phoneHash } });

    if (!user) {
      return { needsRegistration: true };
    }

    if (!user.is_active) {
       throw new Error('User is suspended or inactive');
    }

    // Generate tokens
    const { accessToken, refreshToken } = await AuthService.generateTokens(user);

    // Save refresh token
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        user_id: user.id,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      }
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { last_login: new Date() }
    });

    return {
      needsRegistration: false,
      accessToken,
      refreshToken,
      user: {
        role: user.role,
        entityId: user.entity_id,
        name: user.name,
        district: user.district
      }
    };
  }

  static async generateTokens(user: any) {
    const payload = {
      sub: user.entity_id,
      role: user.role,
      name: user.name,
      district: user.district
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '30d' });

    return { accessToken, refreshToken };
  }

  static async refreshAccessToken(token: string) {
    try {
      const decoded: any = jwt.verify(token, JWT_REFRESH_SECRET);
      
      const storedToken = await prisma.refreshToken.findUnique({
        where: { token },
        include: { user: true }
      });

      if (!storedToken || storedToken.revoked || storedToken.expires_at < new Date()) {
        throw new Error('Invalid or expired refresh token');
      }

      if (!storedToken.user.is_active) {
        throw new Error('User account is inactive');
      }

      // Generate new tokens
      const { accessToken, refreshToken } = await AuthService.generateTokens(storedToken.user);

      // Rotate token
      await prisma.refreshToken.delete({ where: { token } });
      await prisma.refreshToken.create({
        data: {
          token: refreshToken,
          user_id: storedToken.user_id,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        }
      });

      return { accessToken, refreshToken };
    } catch (err) {
      throw new Error('Invalid refresh token');
    }
  }

  static async logout(token: string) {
    await prisma.refreshToken.updateMany({
      where: { token },
      data: { revoked: true }
    });
  }

  static async generateAadhaarOTP(aadhaarNumber: string) {
    // Mock UIDAI API call
    const otp = process.env.NODE_ENV === 'development' ? '123456' : Math.floor(100000 + Math.random() * 900000).toString();
    const redisKey = `aadhaar_otp:${aadhaarNumber}`;
    await redis.setex(redisKey, OTP_TTL, hashSHA256(otp, aadhaarNumber));
    
    logger.info(`[Mock UIDAI] Sent OTP ${otp} to Aadhaar-linked mobile for ${aadhaarNumber}`);
  }

  static async verifyAadhaarOTP(aadhaarNumber: string, otp: string) {
    const redisKey = `aadhaar_otp:${aadhaarNumber}`;
    const storedHash = await redis.get(redisKey);

    if (!storedHash) throw new Error('OTP expired or not requested');

    if (hashSHA256(otp, aadhaarNumber) !== storedHash) {
      throw new Error('Invalid OTP');
    }

    await redis.del(redisKey);
    // Return Aadhaar Hash for DB constraint
    return hashSHA256(aadhaarNumber, process.env.AADHAAR_SALT || 'aadhaar_salt');
  }
}
