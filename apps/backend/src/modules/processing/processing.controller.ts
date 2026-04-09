import { Request, Response, NextFunction } from 'express';
import { ProcessingService } from './processing.service';

export const intake = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body };
    if (req.user && req.user.role === 'PROCESSOR') {
      data.processorID = req.user.sub;
    }
    const result = await ProcessingService.intake(data);
    res.status(201).json({ success: true, data: result, message: 'Processing intake recorded' });
  } catch (error) {
    next(error);
  }
};

export const output = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await ProcessingService.output(req.body);
    res.status(200).json({ success: true, data: result, message: 'Processing output recorded' });
  } catch (error) {
    next(error);
  }
};

export const getBatch = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const record = await ProcessingService.getBatch(req.params.batchId);
    res.status(200).json({ success: true, data: record, message: 'Batch retrieved' });
  } catch (error) {
    next(error);
  }
};
