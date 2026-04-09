import { z } from 'zod';
import { CROP_CODES, DISTRICT_CODES } from '../../utils/id-generator';

const cropOptions = Object.keys(CROP_CODES) as [string, ...string[]];
const districtOptions = Object.keys(DISTRICT_CODES) as [string, ...string[]];

export const registerFarmerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name is required'),
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid Indian phone number'),
    aadhaarHash: z.string().min(64, 'Valid Aadhaar hash required'),
    surveyNumber: z.string().min(1, 'Survey number is required'),
    cropTypes: z.array(z.enum(cropOptions)).min(1, 'At least one crop type is required'),
    district: z.enum(districtOptions, {
      errorMap: () => ({ message: 'Invalid district' }),
    }),
    taluk: z.string().min(2, 'Taluk is required'),
    village: z.string().min(2, 'Village is required'),
    bankAccountRef: z.string().min(1, 'Bank account reference is required'),
    talukOffice: z.string().min(1, 'Taluk office code is required'),
  }),
});

export const searchFarmerSchema = z.object({
  query: z.object({
    district: z.string().optional(),
    taluk: z.string().optional(),
    crop: z.string().optional(),
    status: z.string().optional(),
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
  }),
});
