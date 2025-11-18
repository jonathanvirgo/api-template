import { GoldPriceService } from '../../services/goldPriceService';
import { PrismaClient } from '@prisma/client';
import { NotFoundError } from '../../../../shared/utils/AppError';

jest.mock('@/shared/utils/logger');

// This is the actual prisma instance from the service file
const prisma = new PrismaClient();

describe('GoldPriceService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrUpdatePrices', () => {
    it('should create gold prices successfully', async () => {
      const priceData = [{ name: 'Gold 24K', buy_price: 1000, sell_price: 1100 }];
      const createdPrices = [{ id: BigInt(1) }];

      // Spy on the transaction and mock its implementation
      jest.spyOn(prisma, '$transaction').mockResolvedValue(createdPrices as any);

      const result = await GoldPriceService.createOrUpdatePrices(priceData);

      expect(result).toBeDefined();
      expect(result[0].id).toBe('1');
    });
  });

  describe('getLatestPrices', () => {
    it('should return latest prices with previous prices', async () => {
      const latestTimestamp = new Date();
      const mockLatestPrice = { id: BigInt(2), gold_type_id: BigInt(1), timestamp: latestTimestamp, gold_types: {} };
      const mockPreviousPrice = { id: BigInt(1) };

      jest.spyOn(prisma.gold_prices, 'groupBy').mockResolvedValue([{ _max: { timestamp: latestTimestamp } }] as any);
      jest.spyOn(prisma.gold_prices, 'findFirst')
        .mockResolvedValueOnce(mockLatestPrice as any)
        .mockResolvedValueOnce(mockPreviousPrice as any);
      jest.spyOn(prisma.gold_prices, 'findMany').mockResolvedValue([mockLatestPrice] as any);

      const result = await GoldPriceService.getLatestPrices();

      expect(result).toBeDefined();
      expect(result[0].id).toBe('2');
      expect(result[0].previous_price?.id).toBe('1');
    });
  });

  describe('getById', () => {
    it('should return gold price by id', async () => {
      const mockPrice = { id: BigInt(1) };
      jest.spyOn(prisma.gold_prices, 'findUnique').mockResolvedValue(mockPrice as any);

      const result = await GoldPriceService.getById(1);

      expect(result.id).toBe('1');
    });

    it('should throw NotFoundError if price not found', async () => {
      jest.spyOn(prisma.gold_prices, 'findUnique').mockResolvedValue(null);
      await expect(GoldPriceService.getById(999)).rejects.toThrow(NotFoundError);
    });
  });

  describe('delete', () => {
    it('should delete gold price successfully', async () => {
      const deleteSpy = jest.spyOn(prisma.gold_prices, 'delete').mockResolvedValue({} as any);
      await GoldPriceService.delete(1);
      expect(deleteSpy).toHaveBeenCalledWith({ where: { id: BigInt(1) } });
    });
  });
});
