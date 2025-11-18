import { UserService } from '../../services/userService';
import { PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/shared/utils/AppError';
import bcrypt from 'bcryptjs';

jest.mock('bcryptjs');
jest.mock('@/shared/utils/logger');

const mockPrisma = new PrismaClient() as jest.Mocked<PrismaClient>;

const mockUser = {
  id: BigInt(1),
  email: 'user@example.com',
  name: 'User',
  fullname: 'User Name',
  role_id: 2,
  active: 1,
  avatar: null,
  address: null,
  phone: null,
  birthday: null,
  gender: null,
  password: 'hashedPassword',
  created_at: new Date(),
  updated_at: new Date(),
};

describe('UserService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUsers', () => {
    it('should return paginated users', async () => {
      mockPrisma.user.findMany.mockResolvedValue([mockUser] as any);
      mockPrisma.user.count.mockResolvedValue(1);

      const result = await UserService.getUsers({ page: 1, limit: 10 });

      expect(result).toHaveProperty('users');
      expect(result).toHaveProperty('total');
      expect(result).toHaveProperty('page');
      expect(result).toHaveProperty('limit');
    });
  });

  describe('getUserById', () => {
    it('should return user by id', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);

      const result = await UserService.getUserById(BigInt(1));

      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundError if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(UserService.getUserById(BigInt(999))).rejects.toThrow(NotFoundError);
    });
  });

  describe('createUser', () => {
    it('should create a new user', async () => {
      mockPrisma.role.findUnique.mockResolvedValue({ id: 2 } as any);
      mockPrisma.user.findUnique.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      mockPrisma.user.create.mockResolvedValue(mockUser as any);

      const result = await UserService.createUser({
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
        fullname: 'New User Full',
        role_id: 2,
      });

      expect(result).toHaveProperty('id');
      expect(result.email).toBe(mockUser.email);
    });

    it('should throw ValidationError if email already exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);

      await expect(UserService.createUser({
        email: 'existing@example.com',
        password: 'password123',
        name: 'User',
        fullname: 'User Name',
        role_id: 2,
      })).rejects.toThrow(ValidationError);
    });
  });

  describe('updateUser', () => {
    it('should update user successfully', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        name: 'Updated Name',
      } as any);

      const result = await UserService.updateUser(BigInt(1), { name: 'Updated Name' });

      expect(result.name).toBe('Updated Name');
    });

    it('should throw NotFoundError if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(UserService.updateUser(BigInt(999), { name: 'Updated' })).rejects.toThrow(
        NotFoundError
      );
    });
  });

  describe('deleteUser', () => {
    it('should soft delete user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(mockUser as any);
      mockPrisma.user.update.mockResolvedValue({
        ...mockUser,
        active: 0,
      } as any);

      await UserService.deleteUser(BigInt(1));

      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it('should throw NotFoundError if user not found', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(UserService.deleteUser(BigInt(999))).rejects.toThrow(NotFoundError);
    });
  });
});
