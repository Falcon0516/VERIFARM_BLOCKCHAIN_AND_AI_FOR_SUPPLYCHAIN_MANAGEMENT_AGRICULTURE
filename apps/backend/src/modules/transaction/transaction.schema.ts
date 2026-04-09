import { z } from 'zod';
import { CROP_CODES } from '../../utils/id-generator';

const cropOptions = Object.keys(CROP_CODES) as [string, ...string[]];

export const initiateTxnSchema = z.object({
  body: z.object({
    tokenID: z.string().min(1, 'Token ID required'),
    farmerID: z.string().min(1, 'Farmer ID required'),
    traderID: z.string().min(1, 'Trader ID required'),
    mandiID: z.string().min(1, 'Mandi ID required'),
    pricePerQuintal: z.number().positive('Price must be positive'),
    quantityKg: z.number().positive(),
    commission: z.number().min(0).max(10, 'Commission must be between 0% and 10%'),
    paymentMode: z.enum(['cash', 'bank_transfer', 'cheque', 'upi']),
  }),
});

export const priceCheckSchema = z.object({
  body: z.object({
    crop: z.enum(cropOptions),
    district: z.string().min(2),
  }),
});
