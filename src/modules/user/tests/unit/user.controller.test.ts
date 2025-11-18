import { UserController } from '../../controllers/userController';
import { UserService } from '../../services/userService';
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';

jest.mock('../../services/userService');

describe('UserController', () => {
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

  describe('getUsers', () => {
    it('should return list of users', async () => {
      mockReq.query = { page: '1', limit: '10' };

      (UserService.getUsers as jest.Mock).mockResolvedValue({
        users: [{ id: BigInt(1), email: 'user@example.com' }],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      await UserController.getUsers(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      mockReq.params = { id: '1' };

      (UserService.getUserById as jest.Mock).mockResolvedValue({
        id: BigInt(1),
        email: 'user@example.com',
      });

      await UserController.getUserById(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      mockReq.body = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
        fullname: 'New User Full',
        role_id: 2,
      };

      (UserService.createUser as jest.Mock).mockResolvedValue({
        id: BigInt(1),
        email: 'newuser@example.com',
      });

      await UserController.createUser(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('updateUser', () => {
    it('should update user', async () => {
      mockReq.params = { id: '1' };
      mockReq.body = { name: 'Updated Name' };

      (UserService.updateUser as jest.Mock).mockResolvedValue({
        id: BigInt(1),
        name: 'Updated Name',
      });

      await UserController.updateUser(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('deleteUser', () => {
    it('should delete user', async () => {
      mockReq.params = { id: '1' };

      (UserService.deleteUser as jest.Mock).mockResolvedValue(undefined);

      await UserController.deleteUser(mockReq as AuthenticatedRequest, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });
});
