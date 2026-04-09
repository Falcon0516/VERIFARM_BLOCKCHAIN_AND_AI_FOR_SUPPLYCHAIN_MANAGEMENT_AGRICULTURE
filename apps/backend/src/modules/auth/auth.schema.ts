import { z } from 'zod';

export const sendOtpSchema = z.object({
  body: z.object({
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
    otp: z.string().length(6, 'OTP must be 6 digits'),
  }),
});

export const refreshSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
  }),
});

export const aadhaarOtpSchema = z.object({
  body: z.object({
    aadhaarNumber: z.string().regex(/^\d{12}$/, 'Invalid Aadhaar number (12 digits required)'),
  }),
});

export const verifyAadhaarOtpSchema = z.object({
  body: z.object({
    aadhaarNumber: z.string().regex(/^\d{12}$/, 'Invalid Aadhaar number'),
    otp: z.string().length(6, 'OTP must be 6 digits'),
  }),
});
