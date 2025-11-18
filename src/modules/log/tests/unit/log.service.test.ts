import { LogService } from '../../services/logService';
import { PrismaClient } from '@prisma/client';

jest.mock('@/shared/utils/logger');

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('LogService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getLogs', () => {
    it('should return paginated logs', async () => {
      const mockLogs = [
        {
          id: 1,
          user_id: BigInt(1),
          method: 'GET',
          path: '/api/users',
          status_code: 200,
          created_at: new Date(),
          user: { id: BigInt(1), email: 'user@example.com', name: 'User', fullname: 'User Name' },
        },
      ];

      mockPrisma.apiLog.findMany.mockResolvedValue(mockLogs as any);
      mockPrisma.apiLog.count.mockResolvedValue(1);

      const result = await LogService.getLogs({ page: 1, limit: 10 });

      expect(result).toHaveProperty('logs');
      expect(result).toHaveProperty('pagination');
      expect(result.pagination).toHaveProperty('total');
    });
  });

  describe('getLogById', () => {
    it('should return log by id', async () => {
      const mockLog = {
        id: 1,
        user_id: BigInt(1),
        method: 'GET',
        path: '/api/users',
        status_code: 200,
        created_at: new Date(),
        user: { id: BigInt(1), email: 'user@example.com', name: 'User', fullname: 'User Name' },
      };

      mockPrisma.apiLog.findUnique.mockResolvedValue(mockLog as any);

      const result = await LogService.getLogById(1);

      expect(result).toEqual(mockLog);
    });
  });

  describe('cleanupLogs', () => {
    it('should delete logs older than specified days', async () => {
      mockPrisma.apiLog.deleteMany.mockResolvedValue({ count: 10 });

      const result = await LogService.cleanupLogs(30);

      expect(result).toBe(10);
      expect(mockPrisma.apiLog.deleteMany).toHaveBeenCalled();
    });
  });

  describe('deleteAllLogs', () => {
    it('should delete all logs', async () => {
      mockPrisma.apiLog.deleteMany.mockResolvedValue({ count: 100 });

      const result = await LogService.deleteAllLogs();

      expect(result).toBe(100);
      expect(mockPrisma.apiLog.deleteMany).toHaveBeenCalled();
    });
  });

  describe('getLogStats', () => {
    it('should return log statistics', async () => {
      mockPrisma.apiLog.count.mockResolvedValue(100);
      mockPrisma.apiLog.aggregate.mockResolvedValue({ _avg: { duration: 150 } } as any);
      mockPrisma.apiLog.groupBy.mockResolvedValue([
        { method: 'GET', _count: 50 },
        { method: 'POST', _count: 50 },
      ] as any);

      const result = await LogService.getLogStats();

      expect(result).toHaveProperty('totalLogs');
      expect(result).toHaveProperty('successLogs');
      expect(result).toHaveProperty('errorLogs');
      expect(result).toHaveProperty('avgDuration');
    });
  });
});
