import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { prisma } from '../../config/database';

const router = Router();

router.get('/:entityType/:id', requireAuth, async (req, res, next) => {
  try {
    const { entityType, id } = req.params;
    let trustData: any = { trust_score: 5.0, trust_badge: 'STANDARD' };
    
    if (entityType === 'farmer') {
      const f = await prisma.farmer.findUnique({ where: { farmer_id: id } });
      if (f) trustData = { trust_score: f.trust_score, trust_badge: f.trust_badge };
    }
    
    res.status(200).json({ success: true, data: { entity_id: id, entity_type: entityType, score: trustData.trust_score, badge: trustData.trust_badge, last_updated: new Date() }});
  } catch (err) { next(err); }
});

router.get('/:entityType/:id/history', requireAuth, async (req, res) => {
  res.status(200).json({ success: true, data: { history: [] } });
});

router.get('/watch-list', requireAuth, async (req, res, next) => {
  try {
    const farmers = await prisma.farmer.findMany({ where: { trust_score: { lt: 3.0 } } });
    res.status(200).json({ success: true, data: farmers });
  } catch (err) { next(err); }
});

export default router;
