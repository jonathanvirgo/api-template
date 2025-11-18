import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/authService';
import { AuthenticatedRequest, DeviceInfo } from '@/shared/types';
import { logger } from '@/shared/utils/logger';
import { serializeBigInt } from '@/shared/utils/serializeBigInt';

export class AuthController {
  static async signup(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, name, fullname, phone } = req.body;
      console.log("signup", req.body);
      // Extract device info from request
      const deviceInfo: DeviceInfo = {
        device_name: req.body.device_name || req.headers['user-agent'],
        ip_address: (req.ip || req.socket.remoteAddress) as string,
        user_agent: req.headers['user-agent'],
      };

      const result = await AuthService.signup(
        {
          email,
          password,
          name,
          fullname,
          phone,
        },
        deviceInfo
      );

      logger.info('User signed up successfully', { email });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: serializeBigInt(result),
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;

      // Extract device info from request
      const deviceInfo: DeviceInfo = {
        device_name: req.body.device_name || req.headers['user-agent'],
        ip_address: (req.ip || req.socket.remoteAddress) as string,
        user_agent: req.headers['user-agent'],
      };

      const result = await AuthService.login(email, password, deviceInfo);

      logger.info('User logged in successfully', { email });

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: serializeBigInt(result),
      });
    } catch (error) {
      next(error);
    }
  }

  static async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refresh_token } = req.body;

      const result = await AuthService.refreshToken(refresh_token);

      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: serializeBigInt(result),
      });
    } catch (error) {
      next(error);
    }
  }

  static async logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user || !req.user.tokenId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      await AuthService.logout(BigInt(req.user.tokenId!));

      logger.info('User logged out successfully', { userId: req.user.userId });

      res.status(200).json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error) {
      next(error);
    }
  }

  static async logoutAllDevices(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      await AuthService.logoutAllDevices(BigInt(req.user.userId));

      logger.info('User logged out from all devices', { userId: req.user.userId });

      res.status(200).json({
        success: true,
        message: 'Logged out from all devices successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  static async logoutDevice(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const { token_id } = req.params;

      if (!token_id) {
        res.status(400).json({
          success: false,
          message: 'Token ID is required',
        });
        return;
      }

      await AuthService.logoutDevice(BigInt(req.user.userId), BigInt(token_id));

      logger.info('User logged out from device', { userId: req.user.userId, tokenId: token_id });

      res.status(200).json({
        success: true,
        message: 'Logged out from device successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUserDevices(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const devices = await AuthService.getUserDevices(BigInt(req.user.userId));

      res.status(200).json({
        success: true,
        message: 'Devices retrieved successfully',
        data: serializeBigInt(devices),
      });
    } catch (error) {
      next(error);
    }
  }

  static async getCurrentUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
        return;
      }

      const user = await AuthService.getCurrentUser(BigInt(req.user.userId));

      res.status(200).json({
        success: true,
        message: 'User retrieved successfully',
        data: serializeBigInt(user),
      });
    } catch (error) {
      next(error);
    }
  }
}
