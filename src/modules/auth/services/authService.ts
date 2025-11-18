import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { JWTService } from '@/shared/utils/jwt';
import { UnauthorizedError, ConflictError, ValidationError } from '@/shared/utils/AppError';
import { LoginResponse, TokenPair, UserResponse, DeviceInfo, UserTokenResponse } from '@/shared/types';
import { config } from '@/config/config';
import { v4 as uuidv4 } from 'uuid';
import { getGMT7Date } from '@/shared/utils/timezone';

const prisma = new PrismaClient();

export class AuthService {
  /**
   * Register a new user
   */
  static async signup(
    data: {
      email: string;
      password: string;
      name: string;
      fullname?: string;
      phone?: string;
    },
    deviceInfo?: DeviceInfo
  ): Promise<LoginResponse> {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new ConflictError('User with this email already exists');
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
        role_id: 2, // Default USER role
        active: 1,
      },
      include: {
        role: true,
      },
    });

    // Create token for this device
    const tokenData = await this.createUserToken(user.id, user.email, user.role_id, deviceInfo);

    // Prepare user response
    const userResponse: UserResponse = {
      id: user.id,
      role_id: user.role_id,
      name: user.name,
      fullname: user.fullname,
      avatar: user.avatar,
      email: user.email,
      address: user.address,
      phone: user.phone,
      birthday: user.birthday,
      gender: user.gender,
      active: user.active,
      created_at: user.created_at,
      updated_at: user.updated_at,
      role: {
        id: user.role.id,
        name: user.role.name,
        display_name: user.role.display_name,
      },
    };

    return {
      user: userResponse,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in,
    };
  }

  /**
   * Login user
   */
  static async login(
    email: string,
    password: string,
    deviceInfo?: DeviceInfo
  ): Promise<LoginResponse> {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (user.active !== 1) {
      throw new UnauthorizedError('User account is not active');
    }

    // Verify password
    if (!user.password) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check device limit and clean up old inactive tokens
    await this.enforceDeviceLimit(user.id);

    // Create token for this device
    const tokenData = await this.createUserToken(user.id, user.email, user.role_id, deviceInfo);

    // Prepare user response
    const userResponse: UserResponse = {
      id: user.id,
      role_id: user.role_id,
      name: user.name,
      fullname: user.fullname,
      avatar: user.avatar,
      email: user.email,
      address: user.address,
      phone: user.phone,
      birthday: user.birthday,
      gender: user.gender,
      active: user.active,
      created_at: user.created_at,
      updated_at: user.updated_at,
      role: {
        id: user.role.id,
        name: user.role.name,
        display_name: user.role.display_name,
      },
    };

    return {
      user: userResponse,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in,
    };
  }

  /**
   * Refresh access token
   */
  static async refreshToken(refresh_token: string): Promise<TokenPair> {
    // Verify refresh token
    const payload = JWTService.verifyRefreshToken(refresh_token);

    if (!payload) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Find token in database
    const userToken = await prisma.userToken.findFirst({
      where: {
        refresh_token: refresh_token,
        is_active: 1,
      },
      include: {
        user: {
          include: { role: true },
        },
      },
    });

    if (!userToken) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Check if token is expired
    if (userToken.expires_at && getGMT7Date() > userToken.expires_at) {
      // Deactivate expired token
      await prisma.userToken.update({
        where: { id: userToken.id },
        data: { is_active: 0 },
      });
      throw new UnauthorizedError('Refresh token expired');
    }

    // Generate new token pair
    const tokens = JWTService.generateTokenPair({
      userId: userToken.user_id.toString(),
      email: userToken.user.email,
      roleId: userToken.user.role_id,
      tokenId: userToken.id.toString(),
    });

    // Update tokens in database
    await prisma.userToken.update({
      where: { id: userToken.id },
      data: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        last_used_at: getGMT7Date(),
      },
    });

    return tokens;
  }

  /**
   * Logout user from current device
   */
  static async logout(tokenId: bigint): Promise<void> {
    await prisma.userToken.update({
      where: { id: tokenId },
      data: { is_active: 0 },
    });
  }

  /**
   * Logout user from all devices
   */
  static async logoutAllDevices(userId: bigint): Promise<void> {
    await prisma.userToken.updateMany({
      where: {
        user_id: userId,
        is_active: 1,
      },
      data: { is_active: 0 },
    });
  }

  /**
   * Logout from specific device
   */
  static async logoutDevice(userId: bigint, tokenId: bigint): Promise<void> {
    const token = await prisma.userToken.findFirst({
      where: {
        id: tokenId,
        user_id: userId,
      },
    });

    if (!token) {
      throw new UnauthorizedError('Token not found');
    }

    await prisma.userToken.update({
      where: { id: tokenId },
      data: { is_active: 0 },
    });
  }

  /**
   * Get all active devices for user
   */
  static async getUserDevices(userId: bigint): Promise<UserTokenResponse[]> {
    const tokens = await prisma.userToken.findMany({
      where: {
        user_id: userId,
        is_active: 1,
      },
      orderBy: {
        last_used_at: 'desc',
      },
    });

    return tokens.map((token: any) => ({
      id: token.id,
      device_id: token.device_id,
      device_name: token.device_name,
      ip_address: token.ip_address,
      user_agent: token.user_agent,
      is_active: token.is_active ?? 1,
      last_used_at: token.last_used_at,
      created_at: token.created_at,
    }));
  }

  /**
   * Get current user
   */
  static async getCurrentUser(userId: bigint): Promise<UserResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    return {
      id: user.id,
      role_id: user.role_id,
      name: user.name,
      fullname: user.fullname,
      avatar: user.avatar,
      email: user.email,
      address: user.address,
      phone: user.phone,
      birthday: user.birthday,
      gender: user.gender,
      active: user.active,
      created_at: user.created_at,
      updated_at: user.updated_at,
      role: {
        id: user.role.id,
        name: user.role.name,
        display_name: user.role.display_name,
      },
    };
  }

  /**
   * Create user token for device
   */
  private static async createUserToken(
    userId: bigint,
    email: string,
    roleId: number,
    deviceInfo?: DeviceInfo
  ): Promise<TokenPair> {
    const device_id = deviceInfo?.device_id || uuidv4();

    // Generate tokens
    const tokens = JWTService.generateTokenPair({
      userId: userId.toString(),
      email,
      roleId,
    });

    // Calculate expiration time
    const expiresAt = getGMT7Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + tokens.expires_in);

    // Create token record
    const userToken = await prisma.userToken.create({
      data: {
        user_id: userId,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        device_id,
        device_name: deviceInfo?.device_name,
        ip_address: deviceInfo?.ip_address,
        user_agent: deviceInfo?.user_agent,
        is_active: 1,
        expires_at: expiresAt,
        last_used_at: getGMT7Date(),
      },
    });

    // Update tokens with tokenId
    const updatedTokens = JWTService.generateTokenPair({
      userId: userId.toString(),
      email,
      roleId,
      tokenId: userToken.id.toString(),
    });

    // Update the token record with new tokens that include tokenId
    await prisma.userToken.update({
      where: { id: userToken.id },
      data: {
        access_token: updatedTokens.access_token,
        refresh_token: updatedTokens.refresh_token,
      },
    });

    return updatedTokens;
  }

  /**
   * Enforce device limit per user
   */
  private static async enforceDeviceLimit(userId: bigint): Promise<void> {
    const maxDevices = config.auth.maxDevicesPerUser;

    // Get all active tokens
    const activeTokens = await prisma.userToken.findMany({
      where: {
        user_id: userId,
        is_active: 1,
      },
      orderBy: {
        last_used_at: 'desc',
      },
    });

    // If we're at or over the limit, deactivate the oldest tokens
    if (activeTokens.length >= maxDevices) {
      const tokensToDeactivate = activeTokens.slice(maxDevices - 1);
      const idsToDeactivate = tokensToDeactivate.map((t: any) => t.id);

      await prisma.userToken.updateMany({
        where: {
          id: { in: idsToDeactivate },
        },
        data: { is_active: 0 },
      });
    }
  }
}
