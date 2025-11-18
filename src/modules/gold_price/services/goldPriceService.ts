import { PrismaClient } from '@prisma/client';
import { logger } from '@/shared/utils/logger';
import { NotFoundError } from '@/shared/utils/AppError';
import { getGMT7StartOfDay, getGMT7Yesterday, getGMT7Date } from '@/shared/utils/timezone';
import { get } from 'http';

const prisma = new PrismaClient() as any;

interface UpDownTrend {
  UP: 'up';
  DOWN: 'down';
  NONE: 'none';
}

interface GoldPriceInput {
  name: string;
  buy_price?: number;
  sell_price?: number;
  unit?: string;
  buy_trend?: UpDownTrend;
  sell_trend?: UpDownTrend;
}

export interface PricesGoldInput {
  date: Date | string;
  buy: number;
  cell: number;
  status: number;
  change?: string;
}

export class GoldPriceService {
  /**
   * Create gold prices with timestamp.
   * Each call creates a new record, allowing multiple updates per day.
   * If the gold type does not exist, it will be created.
   */
  static async createOrUpdatePrices(prices: GoldPriceInput[]) {
    // Use callback-based transaction for better control
    const result = await prisma.$transaction(async (tx: any) => {
      const results = [];

      for (const price of prices) {
        // First, find or create the gold type
        let goldType = await tx.gold_types.findFirst({
          where: { name: price.name },
        });

        if (!goldType) {
          goldType = await tx.gold_types.create({
            data: {
              name: price.name,
              unit: price.unit || 'chỉ',
            },
          });
        }

        // Create a new gold price record with current timestamp
        const goldPrice = await tx.gold_prices.create({
          data: {
            gold_type_id: goldType.id,
            timestamp: new Date(), // Current timestamp (accurate to seconds)
            buy_price: price.buy_price,
            sell_price: price.sell_price,
            buy_trend: price.buy_trend,
            sell_trend: price.sell_trend,
          },
        });

        results.push(goldPrice);
      }

      return results;
    });

    logger.info(`${result.length} gold prices created.`);

    // Convert BigInt to string for JSON serialization
    return result.map((item: any) => ({
      ...item,
      id: item.id.toString(),
    }));
  }

  /**
   * Create new PricesGold record
   */
  static async createPricesGold(pricesGold: PricesGoldInput[]) {
    const result = await prisma.$transaction(async (tx: any) => {
      const results = [];
      
      for (const price of pricesGold) {
        const newPrice = await tx.pricesGold.create({
          data: {
            date: new Date(price.date),
            buy: price.buy,
            cell: price.cell,
            status: price.status,
            change: price.change,
            update_at: getGMT7Date(),
          },
        });
        
        results.push(newPrice);
      }
      
      return results;
    });

    logger.info(`${result.length} PricesGold records created.`);

    return result;
  }

  /**
   * Get the latest gold price for each gold type.
   * Returns the most recent record (by timestamp) for each gold type.
   */
  static async getLatestPrices() {
    // Find the latest timestamp for each gold type
    const latestTimestamps = await prisma.gold_prices.groupBy({
      by: ['gold_type_id'],
      _max: {
        timestamp: true,
      },
    });

    if (latestTimestamps.length === 0) {
      return [];
    }

    // Get the latest record for each gold type
    const latestIds: number[] = [];
    for (const item of latestTimestamps) {
      const latestRecord = await prisma.gold_prices.findFirst({
        where: {
          gold_type_id: item.gold_type_id,
          timestamp: item._max.timestamp,
        },
        orderBy: {
          id: 'desc', // If multiple records at same timestamp, get the latest ID
        },
      });
      if (latestRecord) {
        latestIds.push(Number(latestRecord.id));
      }
    }

    // Fetch the full price information for the latest records
    const latestPrices = await prisma.gold_prices.findMany({
      where: {
        id: {
          in: latestIds,
        },
      },
      include: {
        gold_types: true, // Include gold type details
      },
      orderBy: {
        gold_types: {
          id: 'asc',
        },
      },
    });

    // For each latest price, find the latest price from the previous day
    const results = await Promise.all(
      latestPrices.map(async (latestPrice: any) => {
        const startOfPreviousDay = getGMT7Yesterday(); // This returns yesterday at 00:00:00 GMT+7
        const endOfPreviousDay = getGMT7StartOfDay(); // This returns today at 00:00:00 GMT+7
        const previousDayPrice = await prisma.gold_prices.findFirst({
          where: {
            gold_type_id: latestPrice.gold_type_id,
            timestamp: {
              gte: startOfPreviousDay,
              lt: endOfPreviousDay,
            },
          },
          orderBy: {
            timestamp: 'desc', // Get the latest price of the previous day (closest to 24h)
          },
        });

        return {
          buy_price: latestPrice.buy_price,
          sell_price: latestPrice.sell_price,
          buy_trend: latestPrice.buy_trend,
          sell_trend: latestPrice.sell_trend,
          timestamp: latestPrice.timestamp,
          name: latestPrice.gold_types.name,
          unit: latestPrice.gold_types.unit,
          id: latestPrice.id.toString(),
          previous_day_price: previousDayPrice
            ? {
                buy_price: previousDayPrice.buy_price,
                sell_price: previousDayPrice.sell_price,
                timestamp: previousDayPrice.timestamp,
                id: previousDayPrice.id.toString(),
              }
            : null,
        };
      }),
    );

    return results;
  }

  /**
   * Get item by ID
   */
  static async getById(id: number) {
    const item = await prisma.gold_prices.findUnique({
      where: { id: BigInt(id) },
      include: { gold_types: true },
    });

    if (!item) {
      throw new NotFoundError('GoldPrice not found');
    }

    // Convert BigInt to string for JSON serialization
    return {
      ...item,
      id: item.id.toString(),
    };
  }

  /**
   * Delete item
   */
  static async delete(id: number) {
    await prisma.gold_prices.delete({
      where: { id: BigInt(id) },
    });

    logger.info('GoldPrice deleted', { id });
  }
}
