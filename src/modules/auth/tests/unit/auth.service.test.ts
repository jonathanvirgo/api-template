import { AuthService } from '../../services/authService';
import { ConflictError, UnauthorizedError } from '@/shared/utils/AppError';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { JWTService } from '@/shared/utils/jwt';

jest.mock('bcryptjs');
jest.mock('@/shared/utils/jwt');
jest.mock('@/shared/utils/logger');

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;
 
describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('signup', () => {
    it('should successfully register a new user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      mockPrisma.user.create.mockResolvedValue({
        id: BigInt(1),
        email: 'newuser@example.com',
        password: 'hashedPassword',
        name: 'John',
        fullname: 'John Doe',
        phone: '+84123456789',
        role_id: 2,
        active: 1,
        avatar: null,
        address: null,
        birthday: null,
        gender: null,
        created_at: new Date(),
        updated_at: new Date(),
        role: {
          id: 2,
          name: 'user',
          display_name: 'User',
        },
      } as any);
      mockPrisma.userToken.create.mockResolvedValue({
        id: BigInt(1),
        user_id: BigInt(1),
        access_token: 'access_token',
        refresh_token: 'refresh_token',
        active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      } as any);
      (JWTService.generateTokenPair as jest.Mock).mockReturnValue({
        access_token: 'access_token',
        refresh_token: 'refresh_token',
        expires_in: 3600,
      });

      const result = await AuthService.signup({
        email: 'newuser@example.com',
        password: 'password123',
        name: 'John',
        fullname: 'John Doe',
        phone: '+84123456789',
      });

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('access_token');
    });

    it('should throw ConflictError if email exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: BigInt(1) } as any);

      await expect(AuthService.signup({
        email: 'existing@example.com',
        password: 'password123',
        name: 'John',
      })).rejects.toThrow(ConflictError);
    });
  });

  describe('login', () => {
    it('should successfully login user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: BigInt(1),
        email: 'user@example.com',
        password: 'hashedPassword',
        active: 1,
        role_id: 2,
        name: 'User',
        fullname: 'User Name',
        phone: null,
        avatar: null,
        address: null,
        birthday: null,
        gender: null,
        created_at: new Date(),
        updated_at: new Date(),
        role: {
          id: 2,
          name: 'user',
          display_name: 'User',
        },
      } as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockPrisma.userToken.findMany.mockResolvedValue([]);
      mockPrisma.userToken.create.mockResolvedValue({
        id: BigInt(1),
        user_id: BigInt(1),
        access_token: 'access_token',
        refresh_token: 'refresh_token',
        active: 1,
        created_at: new Date(),
        updated_at: new Date(),
      } as any);
      (JWTService.generateTokenPair as jest.Mock).mockReturnValue({
        access_token: 'access_token',
        refresh_token: 'refresh_token',
        expires_in: 3600,
      });

      const result = await AuthService.login('user@example.com', 'password123');

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('access_token');
    });

    it('should throw UnauthorizedError if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(AuthService.login('nonexistent@example.com', 'password123')).rejects.toThrow(
        UnauthorizedError
      );
    });

    it('should throw UnauthorizedError if password incorrect', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: BigInt(1),
        email: 'user@example.com',
        password: 'hashedPassword',
        active: 1,
      } as any);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(AuthService.login('user@example.com', 'wrongpassword')).rejects.toThrow(
        UnauthorizedError
      );
    });
  });

  describe('refreshToken', () => {
    it('should successfully refresh token', async () => {
      const mockToken = {
        id: BigInt(1),
        user_id: BigInt(1),
        refresh_token: 'old_refresh_token',
        is_active: 1,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        user: {
          id: BigInt(1),
          email: 'user@example.com',
          role_id: 2,
          role: { id: 2, name: 'user', display_name: 'User' },
        },
      };

      (JWTService.verifyRefreshToken as jest.Mock).mockReturnValue({ userId: BigInt(1) });
      mockPrisma.userToken.findFirst.mockResolvedValue(mockToken as any);
      mockPrisma.userToken.update.mockResolvedValue(mockToken as any);
      (JWTService.generateTokenPair as jest.Mock).mockReturnValue({
        access_token: 'new_access_token',
        refresh_token: 'new_refresh_token',
        expires_in: 3600,
      });

      const result = await AuthService.refreshToken('old_refresh_token');

      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('refresh_token');
    });

    it('should throw UnauthorizedError if token is invalid', async () => {
      (JWTService.verifyRefreshToken as jest.Mock).mockReturnValue(null);

      await expect(AuthService.refreshToken('invalid_token')).rejects.toThrow(UnauthorizedError);
    });
  });

  describe('logout', () => {
    it('should successfully logout user', async () => {
      mockPrisma.userToken.update.mockResolvedValue({
        id: BigInt(1),
        user_id: BigInt(1),
        is_active: 0,
      } as any);

      await AuthService.logout(BigInt(1));

      expect(mockPrisma.userToken.update).toHaveBeenCalled();
    });
  });
});
