import { Response, NextFunction } from 'express';
import { AuthenticatedRequest, AuthenticatedKamRequest, JWTPayload, JWTPayloadKam } from '@/shared/types';
import { PredictionService } from '../services/predictionService';
import { serializeBigInt } from '@/shared/utils/serializeBigInt';

/**
 * Helper function to extract user ID from JWT payload
 * Handles both JWTPayload and JWTPayloadKam
 */
function getUserId(user: JWTPayload | JWTPayloadKam | undefined): string | null {
  if (!user) return null;
  
  if ('id' in user) {
    return user.id; // JWTPayloadKam
  }
  
  if ('userId' in user) {
    return user.userId; // JWTPayload
  }
  
  return null;
}

export class PredictionController {
  /**
   * Tạo dự đoán mới
   * POST /api/v1/gold/predictions
   */
  static async createPrediction(req: AuthenticatedKamRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const userId = getUserId(req.user);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { prediction } = req.body;

      const result = await PredictionService.createPrediction({
        user_id: BigInt(userId),
        prediction,
        device_info: {
          ip: req.ip || req.socket.remoteAddress,
          user_agent: req.get('user-agent'),
        },
      });

      return res.status(201).json({
        success: true,
        message: 'Dự đoán thành công',
        data: serializeBigInt(result),
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Lấy thông tin game của user
   * GET /api/v1/gold/predictions/me
   */
  static async getUserGameInfo(req: AuthenticatedKamRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const userId = getUserId(req.user);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const info = await PredictionService.getUserGameInfo(BigInt(userId));

      return res.status(200).json({
        success: true,
        message: 'Lấy thông tin game thành công',
        data: serializeBigInt(info),
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Lấy lịch sử dự đoán trong tháng
   * GET /api/v1/gold/predictions/monthly
   */
  static async getUserMonthlyPredictions(req: AuthenticatedKamRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const userId = getUserId(req.user);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const { year, month } = req.query;
      const currentDate = new Date();

      const predictions = await PredictionService.getUserMonthlyPredictions(
        BigInt(userId),
        year ? Number(year) : currentDate.getFullYear(),
        month ? Number(month) : currentDate.getMonth() + 1
      );

      return res.status(200).json({
        success: true,
        message: 'Lấy lịch sử dự đoán thành công',
        data: serializeBigInt(predictions),
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Lấy bảng xếp hạng
   * GET /api/v1/gold/predictions/leaderboard
   */
  static async getLeaderboard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { limit } = req.query;

      const leaderboard = await PredictionService.getLeaderboard(
        limit ? Number(limit) : 100
      );

      return res.status(200).json({
        success: true,
        message: 'Lấy bảng xếp hạng thành công',
        data: serializeBigInt(leaderboard),
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Lấy kho quà của user
   * GET /api/v1/gold/predictions/rewards
   */
  static async getUserRewards(req: AuthenticatedKamRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const userId = getUserId(req.user);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const rewards = await PredictionService.getUserRewards(BigInt(userId));

      return res.status(200).json({
        success: true,
        message: 'Lấy kho quà thành công',
        data: serializeBigInt(rewards),
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Nhập giá vàng và cập nhật kết quả dự đoán
   * POST /api/v1/gold/predictions/update-price
   */
  static async updateGoldPrice(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { date, buy, cell, status, change } = req.body;

      const result = await PredictionService.updateGoldPrice({
        date,
        buy,
        cell,
        status,
        change,
      });

      return res.status(200).json({
        success: true,
        message: 'Cập nhật giá vàng và kết quả dự đoán thành công',
        data: serializeBigInt(result),
      });
    } catch (error) {
      return next(error);
    }
  }

  /**
   * Kiểm tra xem user đã dự đoán ngày hôm nay hay chưa
   * GET /api/v1/gold/predictions/check-today
   */
  static async checkTodayPrediction(req: AuthenticatedKamRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const userId = getUserId(req.user);
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }
      const resultPrediction = await PredictionService.checkIfPredictionExists(userId);
      return res.status(200).json({
        success: true,
        message: 'Kiểm tra dự đoán thành công',
        data: serializeBigInt({
          has_predicted_today: !!resultPrediction.prediction,
          ...resultPrediction.prediction,
          ...resultPrediction.stats
        }),
      });
    } catch (error) {
      return next(error);
    }
  }
}
