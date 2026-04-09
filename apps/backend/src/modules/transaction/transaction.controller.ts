import { Request, Response, NextFunction } from 'express';
import { TransactionService } from './transaction.service';

export const initiateTxn = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = { ...req.body };
    if (req.user && req.user.role === 'TRADER') {
      data.traderID = req.user.sub;
    }
    const result = await TransactionService.initiateTransaction(data);
    res.status(201).json({ success: true, data: result, message: 'Transaction processed' });
  } catch (error) {
    next(error);
  }
};

export const priceCheck = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { crop, district } = req.body;
    const range = await TransactionService.priceCheck(crop, district);
    res.status(200).json({ success: true, data: range, message: 'Price valid range retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getTransaction = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tx = await TransactionService.getTransaction(req.params.txnId);
    res.status(200).json({ success: true, data: tx, message: 'Transaction retrieved' });
  } catch (error) {
    next(error);
  }
};

export const getTraderTransactions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = req.query;
    const txList = await TransactionService.getTraderTransactions(req.params.traderId, Number(page) || 1, Number(limit) || 10);
    res.status(200).json({ success: true, data: txList, message: 'Trader transactions retrieved' });
  } catch (error) {
    next(error);
  }
};
