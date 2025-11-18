import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';
import { KamService } from '../services/kamService';

export class KamController {
  /**
   * Verify token using authenticateKam middleware and return decoded payload
   */
  static async verifyToken(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      // KamService currently just reads decoded user attached by middleware
      const data = KamService.getDecodedFromRequest(req);

      return res.status(200).json({
        success: true,
        message: 'Token is valid',
        data,
      });
    } catch (error) {
      return next(error);
    }
  }
}

export default KamController;
