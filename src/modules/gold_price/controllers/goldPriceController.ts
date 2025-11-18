import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';
import { GoldPriceService, PricesGoldInput } from '../services/goldPriceService';

export class GoldPriceController {
  /**
   * Create or update gold prices
   */
  static async createOrUpdatePrices(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      // Assuming the body contains an array of gold prices
      const prices = req.body;
      console.log('Prices:', prices);
      if(!prices) {
        res.status(400).json({
          success: false,
          message: 'Không tìm thấy giá vàng nào trong request body',
          data: req.body
        });
      }
      const result = await GoldPriceService.createOrUpdatePrices(prices);

      res.status(201).json({
        success: true,
        message: 'Gold prices created or updated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new PricesGold records
   */
  static async createPricesGold(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      // Assuming the body contains an array of PricesGold data
      const pricesGold: PricesGoldInput[] = req.body;
      console.log('PricesGold:', pricesGold);
      if(!pricesGold) {
        res.status(400).json({
          success: false,
          message: 'Không tìm thấy dữ liệu PricesGold trong request body',
          data: req.body
        });
      }
      
      // Convert date strings to Date objects if needed
      const processedPricesGold = pricesGold.map((price) => ({
        ...price,
        date: new Date(price.date)
      }));
      
      const result = await GoldPriceService.createPricesGold(processedPricesGold);

      res.status(201).json({
        success: true,
        message: 'PricesGold records created successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get latest prices for all gold types
   */
  static async getLatestPrices(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const items = await GoldPriceService.getLatestPrices();

      res.status(200).json({
        success: true,
        message: 'Latest gold prices retrieved successfully',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get item by ID
   */
  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      if(isNaN(Number(id))) {
        res.status(400).json({
          success: false,
          message: 'ID is not a number',
        });
        return;
      }
      const item = await GoldPriceService.getById(Number(id));

      res.status(200).json({
        success: true,
        message: 'Item retrieved successfully',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete item
   */
  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await GoldPriceService.delete(Number(id));

      res.status(200).json({
        success: true,
        message: 'Item deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
