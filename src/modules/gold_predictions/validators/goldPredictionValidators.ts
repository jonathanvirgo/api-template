import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '@/shared/utils/AppError';

// Validation schema for prediction
const createPredictionSchema = Joi.object({
  prediction: Joi.string().valid('up', 'down').required().messages({
    'any.only': 'Dự đoán phải là "up" hoặc "down"',
    'any.required': 'Dự đoán là bắt buộc',
  }),
});

// Validation schema for monthly predictions query
const monthlyPredictionsSchema = Joi.object({
  year: Joi.number().integer().min(2020).max(2100).optional(),
  month: Joi.number().integer().min(1).max(12).optional(),
});

// Validation schema for leaderboard query
const leaderboardSchema = Joi.object({
  limit: Joi.number().integer().min(1).max(1000).optional().default(100),
});

export const validateCreatePrediction = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = createPredictionSchema.validate(req.body);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  next();
};

export const validateMonthlyPredictions = (req: Request, _res: Response, next: NextFunction) => {
  const { error, value } = monthlyPredictionsSchema.validate(req.query);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  req.query = value;
  next();
};

export const validateLeaderboard = (req: Request, _res: Response, next: NextFunction) => {
  const { error, value } = leaderboardSchema.validate(req.query);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  req.query = value;
  next();
};

// Validation schema for updating gold price
const updateGoldPriceSchema = Joi.object({
  date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      'string.pattern.base': 'Định dạng ngày không hợp lệ. Sử dụng YYYY-MM-DD',
      'any.required': 'Ngày là bắt buộc',
    }),
  buy: Joi.number().integer().min(0).required().messages({
    'number.base': 'Giá mua phải là số',
    'number.min': 'Giá mua phải lớn hơn hoặc bằng 0',
    'any.required': 'Giá mua là bắt buộc',
  }),
  cell: Joi.number().integer().min(0).required().messages({
    'number.base': 'Giá bán phải là số',
    'number.min': 'Giá bán phải lớn hơn hoặc bằng 0',
    'any.required': 'Giá bán là bắt buộc',
  }),
  status: Joi.number().integer().required().messages({
    'number.base': 'Trạng thái phải là số',
    'any.required': 'Trạng thái là bắt buộc',
  }),
  change: Joi.string().optional().allow(''),
});

// Validation schema for price history query
const priceHistorySchema = Joi.object({
  limit: Joi.number().integer().min(1).max(365).optional().default(30),
});

export const validateUpdateGoldPrice = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = updateGoldPriceSchema.validate(req.body);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  next();
};

export const validatePriceHistory = (req: Request, _res: Response, next: NextFunction) => {
  const { error, value } = priceHistorySchema.validate(req.query);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  req.query = value;
  next();
};

