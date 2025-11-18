import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient() as jest.Mocked<PrismaClient>;

/**
 * Reset all mocks before each test
 */
export function resetAllMocks() {
  jest.clearAllMocks();
}

/**
 * Setup common mocks for all tests
 */
export function setupCommonMocks() {
  // Mock bcryptjs
  jest.mock('bcryptjs', () => ({
    hash: jest.fn((password) => Promise.resolve('hashed_' + password)),
    compare: jest.fn((password, hash) => Promise.resolve(password === hash.replace('hashed_', ''))),
  }));

  // Mock logger
  jest.mock('@/shared/utils/logger', () => ({
    logger: {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    },
  }));

  // Mock JWT
  jest.mock('@/shared/utils/jwt', () => ({
    JWTService: {
      generateAccessToken: jest.fn(() => 'mock_access_token'),
      generateRefreshToken: jest.fn(() => 'mock_refresh_token'),
      generateTokenPair: jest.fn(() => ({
        access_token: 'mock_access_token',
        refresh_token: 'mock_refresh_token',
        expires_in: 3600,
      })),
      verifyAccessToken: jest.fn((token) => ({ userId: BigInt(1), email: 'test@example.com' })),
      verifyRefreshToken: jest.fn((token) => ({ userId: BigInt(1) })),
      verifyToken: jest.fn((token) => ({ userId: BigInt(1), email: 'test@example.com', roleId: 2 })),
    },
  }));
}

/**
 * Get mock Prisma instance
 */
export function getMockPrisma() {
  return prisma;
}

