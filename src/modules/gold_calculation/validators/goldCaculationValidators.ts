import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '@/shared/utils/AppError';

// Validation schema for gold calculation
const calculateGoldSchema = Joi.object({
  amount: Joi.number().positive().required().messages({
    'number.base': 'Số tiền phải là số',
    'number.positive': 'Số tiền phải lớn hơn 0',
    'any.required': 'Số tiền là bắt buộc',
  }),
  purchase_date: Joi.date().max('now').required().messages({
    'date.base': 'Ngày mua không hợp lệ',
    'date.max': 'Ngày mua không được là ngày tương lai',
    'any.required': 'Ngày mua là bắt buộc',
  }),
});

// Validation schema for price history query
const priceHistorySchema = Joi.object({
  from_date: Joi.date().optional(),
  to_date: Joi.date().optional(),
});

export const validateCalculateGold = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = calculateGoldSchema.validate(req.body);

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

// Validation schema for monthly gold accumulation
const monthlyAccumulationSchema = Joi.object({
  monthly_amount: Joi.number().positive().required().messages({
    'number.base': 'Số tiền hàng tháng phải là số',
    'number.positive': 'Số tiền hàng tháng phải lớn hơn 0',
    'any.required': 'Số tiền hàng tháng là bắt buộc',
  }),
  start_date: Joi.date().max('now').required().messages({
    'date.base': 'Ngày bắt đầu không hợp lệ',
    'date.max': 'Ngày bắt đầu không được là ngày tương lai',
    'any.required': 'Ngày bắt đầu là bắt buộc',
  }),
});

export const validateMonthlyAccumulation = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = monthlyAccumulationSchema.validate(req.body);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

  next();
};

