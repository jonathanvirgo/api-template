import { AuthController } from '../../controllers/authController';
import { AuthService } from '../../services/authService';
import { Request, Response, NextFunction } from 'express';

jest.mock('../../services/authService');

describe('AuthController', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockReq = {
      body: {},
      headers: { 'user-agent': 'test-agent' },
      ip: '127.0.0.1',
      socket: { remoteAddress: '127.0.0.1' } as any,
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    mockNext = jest.fn();
  });

  describe('signup', () => {
    it('should successfully signup user', async () => {
      mockReq.body = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'John',
        fullname: 'John Doe',
      };

      (AuthService.signup as jest.Mock).mockResolvedValue({
        user: { id: BigInt(1), email: 'newuser@example.com' },
        access_token: 'access_token',
        refresh_token: 'refresh_token',
      });

      await AuthController.signup(mockReq as Request, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should successfully login user', async () => {
      mockReq.body = {
        email: 'user@example.com',
        password: 'password123',
      };

      (AuthService.login as jest.Mock).mockResolvedValue({
        user: { id: BigInt(1), email: 'user@example.com' },
        access_token: 'access_token',
        refresh_token: 'refresh_token',
      });

      await AuthController.login(mockReq as Request, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should successfully logout user', async () => {
      (mockReq as any).user = { userId: BigInt(1), tokenId: BigInt(1) };

      (AuthService.logout as jest.Mock).mockResolvedValue(undefined);

      await AuthController.logout(mockReq as Request, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });

  describe('refreshToken', () => {
    it('should successfully refresh token', async () => {
      mockReq.body = { refresh_token: 'refresh_token' };

      (AuthService.refreshToken as jest.Mock).mockResolvedValue({
        access_token: 'new_access_token',
        refresh_token: 'new_refresh_token',
        expires_in: 3600,
      });

      await AuthController.refreshToken(mockReq as Request, mockRes as Response, mockNext as NextFunction);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalled();
    });
  });
});
