import { Request, Response, NextFunction } from 'express';
import { PricingService } from './pricing.service';

export const getMsp = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { crop } = req.params;
    const data = await PricingService.getMsp(crop);
    res.status(200).json({ success: true, data, message: 'MSP fetched successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMandi = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { crop, district } = req.params;
    const data = await PricingService.getMandi(crop, district);
    res.status(200).json({ success: true, data, message: 'Mandi prices fetched successfully' });
  } catch (error) {
    next(error);
  }
};

export const getPriceRange = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { crop, district } = req.params;
    const data = await PricingService.getPriceRange(crop, district);
    res.status(200).json({ success: true, data, message: 'Price range calculated successfully' });
  } catch (error) {
    next(error);
  }
};
