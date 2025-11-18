import { Response, NextFunction } from 'express';
import { UserService } from '../services/userService';
import { AuthenticatedRequest } from '@/shared/types';
import { logger } from '@/shared/utils/logger';
import { serializeBigInt } from '@/shared/utils/serializeBigInt';

export class UserController {
  static async getUsers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = req.query.search as string;
      const active = req.query.active !== undefined ? parseInt(req.query.active as string) : undefined;
      const role_id = req.query.role_id ? parseInt(req.query.role_id as string) : undefined;

      const result = await UserService.getUsers({
        page,
        limit,
        search,
        active,
        role_id,
      });

      res.status(200).json({
        success: true,
        message: 'Users retrieved successfully',
        data: serializeBigInt(result.users),
        meta: serializeBigInt({
          page: result.page,
          limit: result.limit,
          total: result.total,
          totalPages: result.totalPages,
        }),
      });
    } catch (error) {
      next(error);
    }
  }

  static async getUserById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const user = await UserService.getUserById(BigInt(id!));

      res.status(200).json({
        success: true,
        message: 'User retrieved successfully',
        data: serializeBigInt(user),
      });
    } catch (error) {
      next(error);
    }
  }

  static async createUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { email, password, name, fullname, phone, role_id, address, birthday, gender } = req.body;

      const user = await UserService.createUser({
        email,
        password,
        name,
        fullname,
        phone,
        role_id,
        address,
        birthday: birthday ? new Date(birthday) : undefined,
        gender,
      });

      logger.info('User created successfully', {
        userId: user.id,
        email: user.email,
      });

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: serializeBigInt(user),
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { name, fullname, phone, avatar, active, role_id, password, address, birthday, gender } = req.body;

      const user = await UserService.updateUser(BigInt(id!), {
        name,
        fullname,
        phone,
        avatar,
        active,
        role_id,
        password,
        address,
        birthday: birthday ? new Date(birthday) : undefined,
        gender,
      });

      logger.info('User updated successfully', {
        userId: user.id,
      });

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: serializeBigInt(user),
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      await UserService.deleteUser(BigInt(id!));

      logger.info('User deleted successfully', {
        userId: id,
      });

      res.status(200).json({
        success: true,
        message: 'User deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
