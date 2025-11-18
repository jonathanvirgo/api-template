import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';
import { LogService } from '../services/logService';
import { logger } from '@/shared/utils/logger';
import { NotFoundError } from '@/shared/utils/AppError';
import { serializeBigInt } from '@/shared/utils/serializeBigInt';

export class LogController {
  /**
   * Get all logs with pagination and filters
   */
  static async getLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const {
        page = 1,
        limit = 50,
        user_id,
        method,
        path,
        status_code,
        start_date,
        end_date,
      } = req.query;

      const result = await LogService.getLogs({
        page: Number(page),
        limit: Number(limit),
        user_id: user_id ? BigInt(user_id as string) : undefined,
        method: method as string,
        path: path as string,
        status_code: status_code ? Number(status_code) : undefined,
        start_date: start_date ? new Date(start_date as string) : undefined,
        end_date: end_date ? new Date(end_date as string) : undefined,
      });

      res.status(200).json({
        success: true,
        message: 'Logs retrieved successfully',
        data: serializeBigInt(result.logs),
        meta: serializeBigInt(result.pagination),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get log by ID
   */
  static async getLogById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const log = await LogService.getLogById(Number(id!));

      if (!log) {
        throw new NotFoundError('Log not found');
      }

      res.status(200).json({
        success: true,
        message: 'Log retrieved successfully',
        data: serializeBigInt(log),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cleanup old logs
   */
  static async cleanupLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { days = 30 } = req.body;

      const deletedCount = await LogService.cleanupLogs(Number(days));

      logger.info('Logs cleaned up', {
        deletedCount,
        days,
        userId: req.user?.userId,
      });

      res.status(200).json({
        success: true,
        message: `Successfully deleted ${deletedCount} logs older than ${days} days`,
        data: serializeBigInt({ deletedCount, days }),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete all logs
   */
  static async deleteAllLogs(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const deletedCount = await LogService.deleteAllLogs();

      logger.warn('All logs deleted', {
        deletedCount,
        userId: req.user?.userId,
      });

      res.status(200).json({
        success: true,
        message: `Successfully deleted all ${deletedCount} logs`,
        data: serializeBigInt({ deletedCount }),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get log statistics
   */
  static async getLogStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { start_date, end_date } = req.query;

      const stats = await LogService.getLogStats(
        start_date ? new Date(start_date as string) : undefined,
        end_date ? new Date(end_date as string) : undefined
      );

      res.status(200).json({
        success: true,
        message: 'Log statistics retrieved successfully',
        data: serializeBigInt(stats),
      });
    } catch (error) {
      next(error);
    }
  }
}
