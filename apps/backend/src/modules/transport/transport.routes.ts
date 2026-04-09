import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as transportController from './transport.controller';
import * as transportSchema from './transport.schema';

// Setup basic dummy upload middleware to mock multer
const upload = { single: () => (req: any, res: any, next: any) => next() };

const router = Router();

router.post('/pickup', requireAuth, requireRole(['TRANSPORTER']), validate(transportSchema.pickupSchema), transportController.pickup);
router.post('/vehicle-photo', requireAuth, requireRole(['TRANSPORTER']), upload.single('photo'), validate(transportSchema.vehiclePhotoSchema), transportController.vehiclePhoto);
router.post('/deliver', requireAuth, requireRole(['TRANSPORTER']), validate(transportSchema.deliverSchema), transportController.deliver);

router.get('/:custodyId', requireAuth, transportController.getCustody);

export default router;
