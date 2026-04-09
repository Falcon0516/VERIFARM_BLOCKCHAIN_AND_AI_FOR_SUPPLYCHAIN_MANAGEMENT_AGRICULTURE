import { Router } from 'express';
import { validate } from '../../middleware/validate.middleware';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as transactionController from './transaction.controller';
import * as transactionSchema from './transaction.schema';

const router = Router();

// Used for restricting specific actions
const requireSelfOrRole = (roles: string[], targetParam: string) => {
  return (req: any, res: any, next: any) => {
    if (roles.includes(req.user.role) || req.user.sub === req.params[targetParam]) {
      return next();
    }
    return res.status(403).json({ success: false, error: 'Forbidden' });
  };
};

router.post('/initiate', requireAuth, requireRole(['TRADER']), validate(transactionSchema.initiateTxnSchema), transactionController.initiateTxn);
router.post('/price-check', requireAuth, requireRole(['TRADER']), validate(transactionSchema.priceCheckSchema), transactionController.priceCheck);

router.get('/:txnId', requireAuth, transactionController.getTransaction);
router.get('/trader/:traderId', requireAuth, requireSelfOrRole(['GOVERNMENT'], 'traderId'), transactionController.getTraderTransactions);

export default router;
