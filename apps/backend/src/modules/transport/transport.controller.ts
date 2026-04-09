import { Request, Response, NextFunction } from 'express';
import { TransportService } from './transport.service';

export const pickup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body };
    if (req.user && req.user.role === 'TRANSPORTER') {
      data.transporterID = req.user.sub;
    }
    const result = await TransportService.pickup(data);
    res.status(201).json({ success: true, data: result, message: 'Pickup recorded' });
  } catch (error) {
    next(error);
  }
};

export const deliver = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await TransportService.deliver(req.body);
    res.status(200).json({ success: true, data: result, message: 'Delivery recorded' });
  } catch (error) {
    next(error);
  }
};

export const vehiclePhoto = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // req.file is populated by multer in middleware
    const result = await TransportService.uploadVehiclePhoto(req.body, (req as any).file || { originalname: 'mock_photo.jpg' });
    res.status(200).json({ success: true, data: result, message: 'Vehicle photo uploaded' });
  } catch (error) {
    next(error);
  }
};

export const getCustody = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const record = await TransportService.getCustody(req.params.custodyId);
    res.status(200).json({ success: true, data: record, message: 'Custody record retrieved' });
  } catch (error) {
    next(error);
  }
};
