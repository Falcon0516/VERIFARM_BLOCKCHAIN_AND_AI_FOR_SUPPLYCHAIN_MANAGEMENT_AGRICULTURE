import { z } from 'zod';

export const retailIntakeSchema = z.object({
  body: z.object({
    processedTokenID: z.string().min(1),
    retailerID: z.string().min(1),
    storeLocation: z.string().min(1),
    receivedQtyKg: z.number().positive(),
    receivedDate: z.string().datetime(),
  }),
});

export const retailGenerateQrSchema = z.object({
  body: z.object({
    processedTokenID: z.string().min(1),
    retailerID: z.string().min(1),
    retailPricePerKg: z.number().positive(),
    packagingDate: z.string().datetime(),
    storeLocation: z.string().min(1),
    numberOfPacks: z.number().int().positive(),
    packSizeKg: z.number().positive(),
  }),
});
