import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as processingController from './processing.controller';
import * as schema from './processing.schema';

const router = Router();

router.post('/intake', requireAuth, requireRole(['PROCESSOR']), validate(schema.processingIntakeSchema), processingController.intake);
router.post('/output', requireAuth, requireRole(['PROCESSOR']), validate(schema.processingOutputSchema), processingController.output);
router.get('/:batchId', requireAuth, processingController.getBatch);

export default router;
