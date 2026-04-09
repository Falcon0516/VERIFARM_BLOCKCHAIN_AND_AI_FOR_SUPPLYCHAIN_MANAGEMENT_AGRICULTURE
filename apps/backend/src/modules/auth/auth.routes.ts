import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth } from '../../middleware/auth.middleware';
import * as authController from './auth.controller';
import * as authSchema from './auth.schema';

const router = Router();

router.post('/send-otp', validate(authSchema.sendOtpSchema), authController.sendOtp);
router.post('/verify-otp', validate(authSchema.verifyOtpSchema), authController.verifyOtp);
router.post('/refresh', validate(authSchema.refreshSchema), authController.refresh);
router.post('/logout', requireAuth, authController.logout);
router.post('/aadhaar-otp', validate(authSchema.aadhaarOtpSchema), authController.sendAadhaarOtp);
router.post('/verify-aadhaar-otp', validate(authSchema.verifyAadhaarOtpSchema), authController.verifyAadhaarOtp);

export default router;
