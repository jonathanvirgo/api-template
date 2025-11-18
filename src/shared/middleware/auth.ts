import { Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { JWTService } from '@/shared/utils/jwt';
import { AuthenticatedRequest } from '@/shared/types';
import { getGMT7Date } from '@/shared/utils/timezone';
import { UnauthorizedError, ForbiddenError } from '@/shared/utils/AppError';
import { config } from '@/config/config';

const prisma = new PrismaClient();

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('authHeader', authHeader);
    if (!authHeader) {
      throw new UnauthorizedError('Authorization header is required');
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
      throw new UnauthorizedError('Token is required');
    }

    // Verify JWT token
    const decoded = JWTService.verifyAccessToken(token);
    console.log('decoded', decoded);
    // Get user from database to verify it still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: BigInt(decoded.userId) },
      select: {
        id: true,
        email: true,
        active: true,
        role_id: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    if (user.active !== 1) {
      throw new UnauthorizedError('User account is not active');
    }

    // Verify token exists in user_tokens table and is active
    if (decoded.tokenId) {
      const userToken = await prisma.userToken.findFirst({
        where: {
          id: BigInt(decoded.tokenId),
          user_id: BigInt(decoded.userId),
          access_token: token,
          is_active: 1,
        },
      });

      if (!userToken) {
        throw new UnauthorizedError('Invalid or expired token. Please login again.');
      }

      // Check if token is expired
      if (userToken.expires_at && getGMT7Date() > userToken.expires_at) {
        // Deactivate expired token
        await prisma.userToken.update({
          where: { id: userToken.id },
          data: { is_active: 0 },
        });
        throw new UnauthorizedError('Token expired. Please login again.');
      }

      // Update last used time
      await prisma.userToken.update({
        where: { id: userToken.id },
        data: { last_used_at: getGMT7Date() },
      });
    }

    // Attach user info to request
    req.user = decoded;

    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return next(error);
    }

    // Handle JWT errors
    if (error instanceof Error) {
      if (error.name === 'JsonWebTokenError') {
        return next(new UnauthorizedError('Invalid token'));
      }
      if (error.name === 'TokenExpiredError') {
        return next(new UnauthorizedError('Token expired'));
      }
    }

    next(new UnauthorizedError('Authentication failed'));
  }
};

export const authenticateKam = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    console.log('authHeader', authHeader);
    if (!authHeader) {
      throw new UnauthorizedError('Authorization header is required');
    }

    const token = authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
      throw new UnauthorizedError('Token is required');
    }

    // Verify JWT token
    const decoded = JWTService.verifyAccessTokenKam(token);
    console.log('decoded', decoded);

    if (!decoded) {
      throw new UnauthorizedError('Invalid token');
    }

    // Check if token is expired based on config.jwt.expiresInKam
    const tokenExpirationSeconds = JWTService.getTokenExpirationTime(config.jwt.expiresInKam);
    const issuedAtTime = new Date((decoded.iat || 0) * 1000);
    const expirationTime = new Date(issuedAtTime.getTime() + tokenExpirationSeconds * 1000);
    
    if (getGMT7Date() > expirationTime) {
      throw new UnauthorizedError('Token expired. Please login again.');
    }
    
    // Attach user info to request
    req.user = decoded;

    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return next(error);
    }

    // Handle JWT errors
    if (error instanceof Error) {
      if (error.name === 'JsonWebTokenError') {
        return next(new UnauthorizedError('Invalid token'));
      }
      if (error.name === 'TokenExpiredError') {
        return next(new UnauthorizedError('Token expired'));
      }
    }

    next(new UnauthorizedError('Authentication failed'));
  }
};

export const authorize = (...roleIds: number[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (!roleIds.includes(req.user.roleId)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }

    next();
  };
};

// Helper to check if user has admin role
export const requireAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return next(new UnauthorizedError('Authentication required'));
  }

  const role = await prisma.role.findUnique({
    where: { id: req.user.roleId },
  });

  if (!role || role.name !== 'ADMIN') {
    return next(new ForbiddenError('Admin access required'));
  }

  next();
};
