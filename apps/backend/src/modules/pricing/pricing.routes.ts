import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as pricingController from './pricing.controller';

const router = Router();

// Pricing routes
router.get('/msp/:crop', pricingController.getMsp);
router.get('/mandi/:crop/:district', pricingController.getMandi);
router.get('/range/:crop/:district', requireAuth, requireRole(['TRADER', 'MANDI_OPERATOR', 'GOVERNMENT']), pricingController.getPriceRange);

export default router;
