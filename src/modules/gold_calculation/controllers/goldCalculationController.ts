import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';
import { GoldCalculationService } from '../services/goldCalculationService';
import { serializeBigInt } from '@/shared/utils/serializeBigInt';

export class GoldCalculationController {
  /**
   * Tính giá trị vàng hiện tại
   * POST /api/v1/gold/calculate
   */
  static async calculateGoldValue(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { amount, purchase_date } = req.body;

      const result = await GoldCalculationService.calculateGoldValue({
        amount: Number(amount),
        purchase_date: new Date(purchase_date),
      });

      res.status(200).json({
        success: true,
        message: 'Tính toán giá trị vàng thành công',
        data: serializeBigInt(result),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Lấy giá vàng hôm nay
   * GET /api/v1/gold/prices/today
   */
  static async getTodayGoldPrices(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const prices = await GoldCalculationService.getTodayGoldPrices();

      res.status(200).json({
        success: true,
        message: 'Lấy giá vàng hôm nay thành công',
        data: serializeBigInt(prices),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Lấy lịch sử giá vàng
   * GET /api/v1/gold/prices/history
   */
  static async getGoldPriceHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { from_date, to_date } = req.query;

      const history = await GoldCalculationService.getGoldPriceHistory(
        from_date ? new Date(from_date as string) : undefined,
        to_date ? new Date(to_date as string) : undefined
      );

      res.status(200).json({
        success: true,
        message: 'Lấy lịch sử giá vàng thành công',
        data: serializeBigInt(history),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Tính tích lũy vàng theo tháng
   * POST /api/v1/gold-caculation/monthly-accumulation
   */
  static async calculateMonthlyAccumulation(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { monthly_amount, start_date } = req.body;

      const result = await GoldCalculationService.calculateMonthlyAccumulation({
        monthly_amount: Number(monthly_amount),
        start_date: new Date(start_date),
      });

      res.status(200).json({
        success: true,
        message: 'Tính toán tích lũy vàng hàng tháng thành công',
        data: serializeBigInt(result),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cập nhật trạng thái thay đổi giá vàng
   * POST /api/v1/gold-caculation/update-price-changes
   */
  static async updateGoldPriceChanges(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const result = await GoldCalculationService.updateGoldPriceChanges();

      res.status(200).json({
        success: true,
        message: result.message,
        data: {
          total_records: result.total_records,
          updated_count: result.updated_count,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
