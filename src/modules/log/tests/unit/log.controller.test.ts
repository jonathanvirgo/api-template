import { LogController } from '../../controllers/logController';
import { LogService } from '../../services/logService';
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';

jest.mock('../../services/logService');

describe('LogController', () => {
  let mockReq: Partial<AuthenticatedRequest>;
  let mockRes: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      body: {},
      query: {},
      params: {},
      user: { userId: BigInt(1) },
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  describe('getLogs', () => {
    it('should return list of logs', async () => {
      mockReq.query = { page: '1', limit: '10' };

      (LogService.getLogs as jest.Mock).mockResolvedValue({
        logs: [{ id: 1, method: 'GET', path: '/api/users' }],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      await LogController.getLogs(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('getLogById', () => {
    it('should return log by id', async () => {
      mockReq.params = { id: '1' };

      (LogService.getLogById as jest.Mock).mockResolvedValue({
        id: 1,
        method: 'GET',
        path: '/api/users',
      });

      await LogController.getLogById(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('cleanupLogs', () => {
    it('should delete old logs', async () => {
      mockReq.body = { days: 30 };

      (LogService.cleanupLogs as jest.Mock).mockResolvedValue(10);

      await LogController.cleanupLogs(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('deleteAllLogs', () => {
    it('should delete all logs', async () => {
      (LogService.deleteAllLogs as jest.Mock).mockResolvedValue(100);

      await LogController.deleteAllLogs(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('getLogStats', () => {
    it('should return log statistics', async () => {
      (LogService.getLogStats as jest.Mock).mockResolvedValue({
        totalLogs: 100,
        successLogs: 90,
        errorLogs: 10,
        avgDuration: 150,
      });

      await LogController.getLogStats(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });
});
