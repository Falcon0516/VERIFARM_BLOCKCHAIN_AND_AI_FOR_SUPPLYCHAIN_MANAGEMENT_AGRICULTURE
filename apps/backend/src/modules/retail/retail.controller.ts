import { Request, Response, NextFunction } from 'express';
import { RetailService } from './retail.service';

export const intake = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body };
    if (req.user && req.user.role === 'RETAILER') {
      data.retailerID = req.user.sub;
    }
    const result = await RetailService.intake(data);
    res.status(201).json({ success: true, data: result, message: 'Retail intake recorded' });
  } catch (error) {
    next(error);
  }
};

export const generateQr = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body };
    if (req.user && req.user.role === 'RETAILER') {
      data.retailerID = req.user.sub;
    }
    const result = await RetailService.generateConsumerQr(data);
    res.status(200).json({ success: true, data: result, message: 'Consumer QR generated' });
  } catch (error) {
    next(error);
  }
};
