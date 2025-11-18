import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { getGMT7Date } from '@/shared/utils/timezone';
import { AuthenticatedRequest } from '@/shared/types';
import { logger } from '@/shared/utils/logger';

const prisma = new PrismaClient();

/**
 * Middleware to log API requests to database
 */
export const apiLogger = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const startTime = Date.now();

  // Capture original send function
  const originalSend = res.send;
  let responseBody: any;

  // Override send function to capture response
  res.send = function (body: any): Response {
    responseBody = body;
    return originalSend.call(this, body);
  };

  // Continue to next middleware
  res.on('finish', async () => {
    try {
      const duration = Date.now() - startTime;
      const userId = req.user?.userId || null;

      // Prepare log data
      const logData = {
        user_id: userId ? BigInt(userId.toString()) : null,
        method: req.method,
        path: req.originalUrl || req.url,
        status_code: res.statusCode,
        duration,
        ip: req.ip || req.socket.remoteAddress || null,
        user_agent: req.get('user-agent') || null,
        request: JSON.stringify({
          headers: req.headers,
          query: req.query,
          body: req.body,
          params: req.params,
        }),
        response: responseBody ? JSON.stringify(responseBody).substring(0, 5000) : null,
        error: res.statusCode >= 400 ? responseBody : null,
      };

      // Save to database asynchronously
      await prisma.apiLog.create({
        data: logData,
      });
    } catch (error) {
      // Log error but don't fail the request
      logger.error('Failed to save API log', { error });
    }
  });

  next();
};

/**
 * Clean up old API logs
 * @param daysToKeep Number of days to keep logs (default: 30)
 */
export const cleanupApiLogs = async (daysToKeep: number = 30): Promise<number> => {
  const cutoffDate = getGMT7Date();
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
};

