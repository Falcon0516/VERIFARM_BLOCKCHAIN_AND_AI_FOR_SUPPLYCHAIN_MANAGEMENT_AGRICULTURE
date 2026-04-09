import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as harvestController from './harvest.controller';
import * as harvestSchema from './harvest.schema';

const router = Router();

router.post('/declare', requireAuth, requireRole(['FARMER', 'GOVERNMENT']), validate(harvestSchema.declareHarvestSchema), harvestController.declareHarvest);
router.post('/verify', requireAuth, requireRole(['MANDI_OPERATOR']), validate(harvestSchema.verifyHarvestSchema), harvestController.verifyHarvest);

router.get('/:tokenId', requireAuth, harvestController.getHarvest);
router.post('/:tokenId/qr', requireAuth, requireRole(['MANDI_OPERATOR', 'FARMER']), harvestController.regenerateQr);
router.get('/:tokenId/labels', requireAuth, requireRole(['MANDI_OPERATOR']), harvestController.getLabels);

export default router;
