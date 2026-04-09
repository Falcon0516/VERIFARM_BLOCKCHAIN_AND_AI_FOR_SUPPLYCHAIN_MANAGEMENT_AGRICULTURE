import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.middleware';
import * as govController from './gov.controller';

const router = Router();

// AI Engine Webhook (internal)
router.post('/anomaly-notify', govController.handleAnomalyNotify);

// Dashboard routes (require GOVERNMENT role)
router.use(requireAuth, requireRole(['GOVERNMENT']));

router.get('/dashboard/summary', govController.getDashboardSummary);
router.get('/transactions', govController.getTransactions);
router.get('/flags', govController.getFlags);
router.patch('/flags/:flagId', govController.updateFlag);
router.get('/subsidy-check', govController.getSubsidyCheck);

// Note: /audit, /farmers, /price-heatmap, /export-compliance left as simple mocks
router.get('/audit/:tokenId', (req, res) => res.json({ success: true, data: { auditChain: [] } }));
router.get('/audit/trader/:traderId', (req, res) => res.json({ success: true, data: [] }));
router.get('/farmers', (req, res) => res.json({ success: true, data: [] }));
router.get('/price-heatmap', (req, res) => res.json({ success: true, data: { districts: [] } }));
router.get('/export-compliance', (req, res) => res.json({ success: true, data: [] }));

export default router;
