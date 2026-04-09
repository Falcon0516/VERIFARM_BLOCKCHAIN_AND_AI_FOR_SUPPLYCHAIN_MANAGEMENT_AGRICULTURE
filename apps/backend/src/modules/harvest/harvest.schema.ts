import { z } from 'zod';
import { CROP_CODES } from '../../utils/id-generator';

const cropOptions = Object.keys(CROP_CODES) as [string, ...string[]];

export const declareHarvestSchema = z.object({
  body: z.object({
    farmerID: z.string().startsWith('KA-', 'Invalid Farmer ID'),
    crop: z.enum(cropOptions),
    declaredBags: z.number().int().positive('Must be greater than 0'),
    kgPerBag: z.number().positive(),
    harvestDate: z.string().datetime(),
    location: z.string().min(2),
    district: z.string().min(2),
    season: z.string().min(2),
  }),
});

export const verifyHarvestSchema = z.object({
  body: z.object({
    tokenID: z.string().min(1),
    verifiedQtyKg: z.number().positive(),
    operatorID: z.string().min(1),
    mandiID: z.string().min(1),
  }),
});
