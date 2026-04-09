import { Request, Response, NextFunction } from 'express';
import { FarmerService } from './farmer.service';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await FarmerService.registerFarmer(req.body);
    res.status(201).json({ success: true, data: result, message: 'Registration successful' });
  } catch (error) {
    next(error);
  }
};

export const getFarmer = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const farmer = await FarmerService.getFarmerProfile(req.params.id);
    res.status(200).json({ success: true, data: farmer, message: 'Farmer details retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getTokens = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = req.query;
    const tokens = await FarmerService.getTokens(req.params.id, Number(page) || 1, Number(limit) || 10);
    res.status(200).json({ success: true, data: tokens, message: 'Farmer tokens retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = req.query;
    const tx = await FarmerService.getTransactions(req.params.id, Number(page) || 1, Number(limit) || 10);
    res.status(200).json({ success: true, data: tx, message: 'Farmer transactions retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getTrustScore = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const score = await FarmerService.getTrustScore(req.params.id);
    res.status(200).json({ success: true, data: score, message: 'Trust score retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getPassport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const farmer = await FarmerService.getFarmerProfile(req.params.id);
    const score = await FarmerService.getTrustScore(req.params.id);
    
    const passportUrl = `https://verify.verifarm.in/passport/${req.params.id}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(passportUrl)}`;
    
    res.status(200).json({
      success: true,
      data: {
        name: farmer.name,
        farmer_id: farmer.farmer_id,
        crop_types: farmer.crop_types,
        district: farmer.district,
        trust_score: score.score,
        trust_badge: score.badge,
        passport_qr_url: qrCodeUrl,
      },
      message: 'Passport retrieved'
    });
  } catch (error) {
    next(error);
  }
};

export const searchFarmers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const results = await FarmerService.search(req.query);
    res.status(200).json({ success: true, data: results, message: 'Farmers searched successfully' });
  } catch (error) {
    next(error);
  }
};
