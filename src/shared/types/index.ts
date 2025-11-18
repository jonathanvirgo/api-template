import { Request } from 'express';
import type { User, UserToken } from '@prisma/client';

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterQuery {
  search?: string;
  status?: number;
  role_id?: number;
  created_from?: string;
  created_to?: string;
}

// Auth Types
export interface JWTPayload {
  userId: string; // Changed from bigint to string for JWT serialization
  email: string;
  roleId: number;
  tokenId?: string; // Changed from bigint to string for JWT serialization
  iat?: number;
  exp?: number;
}

export interface JWTPayloadKam {
  id: string; // Changed from bigint to string for JWT serialization
  role: number;
  typ: string; // Changed from bigint to string for JWT serialization
  iss: string;
  exp?: number;
  jti: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

export interface AuthenticatedKamRequest extends Request {
  user?: JWTPayloadKam;
}

export interface UserResponse extends Omit<User, 'password'> {
  role?: {
    id: number;
    name: string;
    display_name: string;
  };
}

export interface LoginResponse {
  user: UserResponse;
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}

export interface DeviceInfo {
  device_id?: string;
  device_name?: string;
  ip_address?: string;
  user_agent?: string;
}

export interface UserTokenResponse {
  id: bigint;
  device_id: string | null;
  device_name: string | null;
  ip_address: string | null;
  user_agent: string | null;
  is_active: number;
  last_used_at: Date | null;
  created_at: Date | null;
}
