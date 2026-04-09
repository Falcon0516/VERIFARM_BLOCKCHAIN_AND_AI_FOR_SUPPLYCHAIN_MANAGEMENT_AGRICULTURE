import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as farmerController from './farmer.controller';
import * as farmerSchema from './farmer.schema';

const router = Router();

// Used for restricting specific actions to farmer themselves
const requireSelfOrRole = (roles: string[]) => {
  return (req: any, res: any, next: any) => {
    if (roles.includes(req.user.role) || req.user.sub === req.params.id) {
      return next();
    }
    return res.status(403).json({ success: false, error: 'Forbidden: Cannot access other profiles' });
  };
};

router.post('/register', requireAuth, requireRole(['GOVERNMENT']), validate(farmerSchema.registerFarmerSchema), farmerController.register);
router.get('/search', requireAuth, requireRole(['GOVERNMENT']), validate(farmerSchema.searchFarmerSchema), farmerController.searchFarmers);

router.get('/:id', requireAuth, requireSelfOrRole(['GOVERNMENT', 'MANDI_OPERATOR']), farmerController.getFarmer);
router.get('/:id/tokens', requireAuth, requireSelfOrRole(['GOVERNMENT', 'MANDI_OPERATOR']), farmerController.getTokens);
router.get('/:id/transactions', requireAuth, requireSelfOrRole(['GOVERNMENT']), farmerController.getTransactions);
router.get('/:id/trust-score', requireAuth, requireSelfOrRole(['GOVERNMENT']), farmerController.getTrustScore);
router.get('/:id/passport', requireAuth, requireSelfOrRole(['GOVERNMENT']), farmerController.getPassport);

export default router;
