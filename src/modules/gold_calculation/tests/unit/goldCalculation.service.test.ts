import { GoldCalculationService } from '../../services/goldCalculationService';
import { PrismaClient } from '@prisma/client';

jest.mock('@/shared/utils/logger');

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

describe('GoldCalculationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateGoldValue', () => {
    it('should calculate gold value correctly', async () => {
      const input = {
        amount: 10000000,
        purchase_date: new Date('2025-01-01'),
      };

      const mockPurchasePrice = {
        id: BigInt(1),
        date: new Date('2025-01-01'),
        buy: 1000,
        cell: 1100,
        status: 'active',
      };

      const mockCurrentPrice = {
        id: BigInt(2),
        date: new Date(),
        buy: 1050,
        cell: 1150,
        status: 'active',
      };

      mockPrisma.pricesGold.findFirst.mockResolvedValueOnce(mockPurchasePrice as any);
      mockPrisma.pricesGold.findFirst.mockResolvedValueOnce(mockCurrentPrice as any);

      const result = await GoldCalculationService.calculateGoldValue(input);

      expect(result).toHaveProperty('purchase_info');
      expect(result).toHaveProperty('current_info');
      expect(result).toHaveProperty('profit');
    });

    it('should throw ValidationError if amount is invalid', async () => {
      const input = {
        amount: -1000,
        purchase_date: new Date(),
      };

      await expect(GoldCalculationService.calculateGoldValue(input)).rejects.toThrow();
    });
  });

  describe('getTodayGoldPrices', () => {
    it('should return today gold prices', async () => {
      const mockPrice = {
        id: BigInt(1),
        date: new Date(),
        buy: 1000,
        cell: 1100,
        status: 'active',
      };

      mockPrisma.pricesGold.findFirst.mockResolvedValue(mockPrice as any);

      const result = await GoldCalculationService.getTodayGoldPrices();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should return empty array if no price found', async () => {
      mockPrisma.pricesGold.findFirst.mockResolvedValue(null);

      const result = await GoldCalculationService.getTodayGoldPrices();

      expect(result).toEqual([]);
    });
  });

  describe('getGoldPriceHistory', () => {
    it('should return gold price history', async () => {
      const mockHistory = [
        {
          id: BigInt(1),
          date: new Date('2025-01-01'),
          buy: 1000,
          cell: 1100,
          status: 'active',
        },
      ];

      mockPrisma.pricesGold.findMany.mockResolvedValue(mockHistory as any);

      const result = await GoldCalculationService.getGoldPriceHistory();

      expect(Array.isArray(result)).toBe(true);
      expect(mockPrisma.pricesGold.findMany).toHaveBeenCalled();
    });
  });
});
