import { PrismaClient } from '@prisma/client';
import { NotFoundError, ValidationError } from '@/shared/utils/AppError';
import { logger } from '@/shared/utils/logger';
import bcrypt from 'bcryptjs';
import { UserResponse } from '@/shared/types';

const prisma = new PrismaClient();

export interface CreateUserData {
  email: string;
  password: string;
  name: string;
  fullname?: string;
  phone?: string;
  role_id: number;
  address?: string;
  birthday?: Date;
  gender?: number;
}

export interface UpdateUserData {
  name?: string;
  fullname?: string;
  phone?: string;
  avatar?: string;
  active?: number;
  role_id?: number;
  password?: string;
  address?: string;
  birthday?: Date;
  gender?: number;
}

export interface GetUsersFilters {
  page: number;
  limit: number;
  search?: string;
  active?: number;
  role_id?: number;
}

export class UserService {
  static async getUsers(filters: GetUsersFilters) {
    const { page, limit, search, active, role_id } = filters;
    const skip = (page - 1) * limit;

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { fullname: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (active !== undefined) {
      whereClause.active = active;
    }

    if (role_id) {
      whereClause.role_id = role_id;
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        select: {
          id: true,
          email: true,
          name: true,
          fullname: true,
          phone: true,
          avatar: true,
          active: true,
          role_id: true,
          address: true,
          birthday: true,
          gender: true,
          created_at: true,
          updated_at: true,
          role: {
            select: {
              id: true,
              name: true,
              display_name: true,
            },
          },
        },
      }),
      prisma.user.count({ where: whereClause }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      users,
      total,
      page,
      limit,
      totalPages,
    };
  }

  static async getUserById(id: bigint): Promise<UserResponse> {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        fullname: true,
        phone: true,
        avatar: true,
        active: true,
        role_id: true,
        address: true,
        birthday: true,
        gender: true,
        created_at: true,
        updated_at: true,
        role: {
          select: {
            id: true,
            name: true,
            display_name: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user as any as UserResponse;
  }

  static async createUser(data: CreateUserData): Promise<UserResponse> {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ValidationError('Email already exists');
    }

    // Verify role exists
    const role = await prisma.role.findUnique({
      where: { id: data.role_id },
    });

    if (!role) {
      throw new NotFoundError('Role not found');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        fullname: data.fullname,
        phone: data.phone,
        role_id: data.role_id,
        address: data.address,
        birthday: data.birthday,
        gender: data.gender,
        active: 1,
      },
      select: {
        id: true,
        email: true,
        name: true,
        fullname: true,
        phone: true,
        avatar: true,
        active: true,
        role_id: true,
        address: true,
        birthday: true,
        gender: true,
        created_at: true,
        updated_at: true,
        role: {
          select: {
            id: true,
            name: true,
            display_name: true,
          },
        },
      },
    });

    logger.info('User created successfully', { userId: user.id });
    return user as any as UserResponse;
  }

  static async updateUser(id: bigint, data: UpdateUserData): Promise<UserResponse> {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify role exists if role_id is being updated
    if (data.role_id) {
      const role = await prisma.role.findUnique({
        where: { id: data.role_id },
      });

      if (!role) {
        throw new NotFoundError('Role not found');
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.fullname !== undefined) updateData.fullname = data.fullname;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.active !== undefined) updateData.active = data.active;
    if (data.role_id !== undefined) updateData.role_id = data.role_id;
    if (data.address !== undefined) updateData.address = data.address;
    if (data.birthday !== undefined) updateData.birthday = data.birthday;
    if (data.gender !== undefined) updateData.gender = data.gender;

    // Hash new password if provided and it's different from current password
    if (data.password && user.password) {
      // Check if the new password is different from the current one
      const isSamePassword = await bcrypt.compare(data.password, user.password);
      if (!isSamePassword) {
        updateData.password = await bcrypt.hash(data.password, 10);
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        fullname: true,
        phone: true,
        avatar: true,
        active: true,
        role_id: true,
        address: true,
        birthday: true,
        gender: true,
        created_at: true,
        updated_at: true,
        role: {
          select: {
            id: true,
            name: true,
            display_name: true,
          },
        },
      },
    });

    logger.info('User updated successfully', { userId: updatedUser.id });
    return updatedUser as any as UserResponse;
 }

  static async deleteUser(id: bigint): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Soft delete by setting active to 0
    await prisma.user.update({
      where: { id },
      data: { active: 0 },
    });

    logger.info('User deleted successfully', { userId: id });
  }
}
