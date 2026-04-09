import { Request, Response, NextFunction } from 'express';
import { PublicService } from './public.service';

export const verifyProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await PublicService.verifyProduct(req.params.tokenId);
    res.status(200).json({ success: true, data, message: 'Product provenance verified' });
  } catch (error) {
    next(error);
  }
};

export const getBlockchainData = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await PublicService.getBlockchainData(req.params.tokenId);
    res.status(200).json({ success: true, data, message: 'Blockchain data retrieved' });
  } catch (error) {
    next(error);
  }
};
