import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '@/shared/utils/AppError';

// Validation schema for log query parameters
const logQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(100).optional().default(50),
  user_id: Joi.string().optional(),
  method: Joi.string().optional(),
  path: Joi.string().optional(),
  status_code: Joi.number().integer().optional(),
  start_date: Joi.date().optional(),
  end_date: Joi.date().optional(),
});

// Validation schema for log stats query parameters
const logStatsQuerySchema = Joi.object({
  start_date: Joi.date().optional(),
  end_date: Joi.date().optional(),
});

// Validation schema for log ID param
const logIdParamSchema = Joi.object({
  id: Joi.string().required().messages({
    'any.required': 'Log ID is required',
  }),
});

// Validation schema for cleanup logs body
const cleanupLogsSchema = Joi.object({
  days: Joi.number().integer().min(1).optional().default(30).messages({
    'number.base': 'Days must be a number',
    'number.min': 'Days must be at least 1',
  }),
});

export const validateLogQuery = (req: Request, _res: Response, next: NextFunction) => {
  const { error, value } = logQuerySchema.validate(req.query);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  req.query = value;
  next();
};

export const validateLogStatsQuery = (req: Request, _res: Response, next: NextFunction) => {
  const { error, value } = logStatsQuerySchema.validate(req.query);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  req.query = value;
  next();
};

export const validateLogIdParam = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = logIdParamSchema.validate(req.params);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  next();
};

export const validateCleanupLogs = (req: Request, _res: Response, next: NextFunction) => {
  const { error, value } = cleanupLogsSchema.validate(req.body);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  req.body = value;
  next();
};

