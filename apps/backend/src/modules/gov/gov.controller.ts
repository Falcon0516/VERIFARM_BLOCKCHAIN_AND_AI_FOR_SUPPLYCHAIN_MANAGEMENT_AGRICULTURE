import { Request, Response, NextFunction } from 'express';
import { GovService } from './gov.service';

export const getDashboardSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GovService.getDashboardSummary(req.query.district as string);
    res.status(200).json({ success: true, data, message: 'Dashboard summary retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GovService.getTransactions(req.query);
    res.status(200).json({ success: true, data, message: 'Transactions retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getFlags = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GovService.getFlags(req.query);
    res.status(200).json({ success: true, data, message: 'Flags retrieved' });
  } catch (error) {
    next(error);
  }
};

export const updateFlag = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviewerId = req.user.sub;
    const { status, notes } = req.body;
    const data = await GovService.updateFlag(req.params.flagId, status, notes, reviewerId);
    res.status(200).json({ success: true, data, message: 'Flag updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const getSubsidyCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await GovService.getSubsidyCheck(req.query.district as string);
    res.status(200).json({ success: true, data, message: 'Subsidy check completed' });
  } catch (error) {
    next(error);
  }
};

export const handleAnomalyNotify = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const aiKey = req.headers['x-ai-engine-key'];
    if (aiKey !== process.env.AI_ENGINE_API_KEY) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Invalid AI Engine Key' });
    }

    const { flags } = req.body;
    if (!flags || !Array.isArray(flags)) {
      return res.status(400).json({ success: false, error: 'Invalid flags payload' });
    }

    // Emit real-time notifications to relevant government official rooms
    // We expect the flag to have details about the region (e.g., district) in the detail or we can query it
    // For now, emit to a general 'gov-alerts' or 'gov-all' room and specific district if possible
    const io = req.app.get('io');
    if (io) {
      flags.forEach(flag => {
        // Broadcast to all government users at once or by district
        io.to('government-district-all').emit('anomaly:new', flag);
        // If we can extract district from entity_id or detail, we can be more specific
        // io.to(`gov-${flag.district}`).emit('anomaly:new', flag);
      });
    }

    res.status(200).json({ success: true, message: `Processed ${flags.length} anomaly notifications` });
  } catch (error) {
    next(error);
  }
};
