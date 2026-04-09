import { Router } from 'express';
import * as publicController from './public.controller';

const router = Router();

// Public routes (no auth required)
router.get('/verify/:tokenId', publicController.verifyProduct);
router.get('/verify/:tokenId/blockchain', publicController.getBlockchainData);

export default router;
