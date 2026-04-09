import { z } from 'zod';

export const processingIntakeSchema = z.object({
  body: z.object({
    sourceTokenID: z.string().min(1),
    processorID: z.string().min(1),
    fssaiLicense: z.string().min(1),
    gstNumber: z.string().min(1),
    inputQtyKg: z.number().positive(),
    intakeDate: z.string().datetime(),
    processType: z.enum(['milling', 'drying', 'grading']),
  }),
});

export const processingOutputSchema = z.object({
  body: z.object({
    batchID: z.string().min(1),
    outputQtyKg: z.number().positive(),
    outputDate: z.string().datetime(),
  }),
});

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
