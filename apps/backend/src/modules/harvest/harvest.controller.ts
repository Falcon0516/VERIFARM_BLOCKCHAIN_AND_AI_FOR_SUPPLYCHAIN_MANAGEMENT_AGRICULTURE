import { Request, Response, NextFunction } from 'express';
import { HarvestService } from './harvest.service';

export const declareHarvest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await HarvestService.declareHarvest(req.body);
    res.status(201).json({ success: true, data: result, message: 'Harvest declared successfully' });
  } catch (error) {
    next(error);
  }
};

export const verifyHarvest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body };
    if (req.user && req.user.role === 'MANDI_OPERATOR') {
      data.operatorID = req.user.sub;
    }
    const result = await HarvestService.verifyHarvest(data);
    res.status(200).json({ success: true, data: result, message: 'Harvest verified successfully' });
  } catch (error) {
    next(error);
  }
};

export const getHarvest = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = await HarvestService.getHarvestToken(req.params.tokenId);
    res.status(200).json({ success: true, data: token, message: 'Harvest token retrieved' });
  } catch (error) {
    next(error);
  }
};

export const regenerateQr = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = await HarvestService.getHarvestToken(req.params.tokenId);
    if (!token.qr_code_url) throw new Error('No QR code exists for this token');
    
    res.status(200).json({ success: true, data: { qr_code_url: token.qr_code_url }, message: 'QR Regenerated' });
  } catch (error) {
    next(error);
  }
};

export const getLabels = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await HarvestService.generateLabels(req.params.tokenId);
    res.status(200).json({ success: true, data, message: 'Labels generated successfully' });
  } catch (error) {
    next(error);
  }
};
