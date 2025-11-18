import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';
import { UnauthorizedError } from '@/shared/utils/AppError';
import { config } from '@/config/config';

/**
 * Middleware to authenticate requests using API Key
 * API Key can be provided in:
 * 1. Header: X-API-Key
 * 2. Query parameter: api_key
 */
export const authenticateApiKey = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get API key from header or query parameter
    const apiKey = req.headers['x-api-key'] as string || req.query.api_key as string;

    if (!apiKey) {
      throw new UnauthorizedError('API Key is required. Provide it via X-API-Key header or api_key query parameter');
    }

    // Validate API key
    const validApiKeys = config.apiKeys.validKeys;
    
    if (!validApiKeys.includes(apiKey)) {
      throw new UnauthorizedError('Invalid API Key');
    }

    // API key is valid, continue to next middleware
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return next(error);
    }

    next(new UnauthorizedError('API Key authentication failed'));
  }
};

/**
 * Middleware that allows both Bearer token and API Key authentication
 * Tries Bearer token first, then falls back to API Key
 */
export const authenticateBearerOrApiKey = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const apiKey = req.headers['x-api-key'] as string || req.query.api_key as string;

    // If Bearer token is provided, use it
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Import authenticate middleware dynamically to avoid circular dependency
      const { authenticate } = await import('./auth');
      return authenticate(req, res, next);
    }

    // Otherwise, try API Key
    if (apiKey) {
      return authenticateApiKey(req, res, next);
    }

    throw new UnauthorizedError('Authentication required. Provide either Bearer token or API Key');
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      return next(error);
    }

    next(new UnauthorizedError('Authentication failed'));
  }
};

