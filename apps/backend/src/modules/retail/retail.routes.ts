import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as retailController from './retail.controller';
import * as schema from './retail.schema';

const router = Router();

router.post('/intake', requireAuth, requireRole(['RETAILER']), validate(schema.retailIntakeSchema), retailController.intake);
router.post('/generate-consumer-qr', requireAuth, requireRole(['RETAILER']), validate(schema.retailGenerateQrSchema), retailController.generateQr);

export default router;
