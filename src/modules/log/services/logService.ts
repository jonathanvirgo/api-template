import { PrismaClient } from '@prisma/client';
import { logger } from '@/shared/utils/logger';

const prisma = new PrismaClient();

export interface GetLogsFilters {
  page: number;
  limit: number;
  user_id?: bigint;
  method?: string;
  path?: string;
  status_code?: number;
  start_date?: Date;
  end_date?: Date;
}

export class LogService {
  /**
   * Get API logs with pagination and filters
   */
  static async getLogs(filters: GetLogsFilters) {
    const { page, limit, user_id, method, path, status_code, start_date, end_date } = filters;

    const where: any = {};

    if (user_id) where.user_id = user_id;
    if (method) where.method = method;
    if (path) where.path = { contains: path };
    if (status_code) where.status_code = status_code;
    if (start_date || end_date) {
      where.created_at = {};
      if (start_date) where.created_at.gte = start_date;
      if (end_date) where.created_at.lte = end_date;
    }

    const [logs, total] = await Promise.all([
      prisma.apiLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              fullname: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.apiLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get log by ID
   */
  static async getLogById(id: number) {
    const log = await prisma.apiLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            fullname: true,
          },
        },
      },
    });

    return log;
  }

  /**
   * Delete logs older than specified days
   */
  static async cleanupLogs(daysToKeep: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await prisma.apiLog.deleteMany({
      where: {
        created_at: {
          lt: cutoffDate,
        },
      },
    });

    logger.info(`Cleaned up ${result.count} API logs older than ${daysToKeep} days`);
    return result.count;
  }

  /**
   * Delete all logs
   */
  static async deleteAllLogs(): Promise<number> {
    const result = await prisma.apiLog.deleteMany({});
    logger.info(`Deleted all ${result.count} API logs`);
    return result.count;
  }

  /**
   * Get log statistics
   */
  static async getLogStats(start_date?: Date, end_date?: Date) {
    const where: any = {};
    if (start_date || end_date) {
      where.created_at = {};
      if (start_date) where.created_at.gte = start_date;
      if (end_date) where.created_at.lte = end_date;
    }

    const [
      totalLogs,
      successLogs,
      errorLogs,
      avgDuration,
      methodStats,
      statusCodeStats,
    ] = await Promise.all([
      prisma.apiLog.count({ where }),
      prisma.apiLog.count({ where: { ...where, status_code: { lt: 400 } } }),
      prisma.apiLog.count({ where: { ...where, status_code: { gte: 400 } } }),
      prisma.apiLog.aggregate({
        where,
        _avg: { duration: true },
      }),
      prisma.apiLog.groupBy({
        by: ['method'],
        where,
        _count: true,
      }),
      prisma.apiLog.groupBy({
        by: ['status_code'],
        where,
        _count: true,
      }),
    ]);

    return {
      totalLogs,
      successLogs,
      errorLogs,
      avgDuration: avgDuration._avg.duration || 0,
      methodStats,
      statusCodeStats,
    };
  }
}

