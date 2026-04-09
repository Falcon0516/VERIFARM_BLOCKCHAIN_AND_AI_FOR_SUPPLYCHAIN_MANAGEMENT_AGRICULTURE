import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';

export const sendOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone } = req.body;
    await AuthService.generateAndSendOTP(phone);
    res.status(200).json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    next(error);
  }
};

export const verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone, otp } = req.body;
    const result = await AuthService.verifyOTPAndLogin(phone, otp);
    
    if (result.needsRegistration) {
      return res.status(200).json({ success: true, data: { needsRegistration: true }, message: 'User not registered' });
    }

    res.status(200).json({ success: true, data: result, message: 'Login successful' });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await AuthService.refreshAccessToken(refreshToken);
    res.status(200).json({ success: true, data: tokens, message: 'Token refreshed' });
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      await AuthService.logout(token);
    }
    res.status(200).json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const sendAadhaarOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { aadhaarNumber } = req.body;
    await AuthService.generateAadhaarOTP(aadhaarNumber);
    res.status(200).json({ success: true, message: 'Aadhaar OTP sent successfully' });
  } catch (error) {
    next(error);
  }
};

export const verifyAadhaarOtp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { aadhaarNumber, otp } = req.body;
    const aadhaarHash = await AuthService.verifyAadhaarOTP(aadhaarNumber, otp);
    res.status(200).json({ success: true, data: { aadhaarHash }, message: 'Aadhaar verified successfully' });
  } catch (error) {
    next(error);
  }
};
