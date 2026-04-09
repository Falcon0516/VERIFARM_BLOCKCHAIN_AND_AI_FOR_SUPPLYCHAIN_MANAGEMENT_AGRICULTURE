import { z } from 'zod';

export const pickupSchema = z.object({
  body: z.object({
    tokenID: z.string().min(1),
    vehicleNo: z.string().min(4),
    loadGPS: z.string().regex(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, 'Invalid GPS format (lat,lng)'),
    loadTimestamp: z.string().datetime(),
    bagsLoaded: z.number().int().positive(),
    expectedDestGPS: z.string().regex(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, 'Invalid GPS format (lat,lng)'),
  }),
});

export const deliverSchema = z.object({
  body: z.object({
    custodyID: z.string().min(1),
    deliveryGPS: z.string().regex(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, 'Invalid GPS format (lat,lng)'),
    deliveryTimestamp: z.string().datetime(),
    bagsDelivered: z.number().int().positive(),
  }),
});

export const vehiclePhotoSchema = z.object({
  body: z.object({
    custodyID: z.string().min(1),
  }),
});
