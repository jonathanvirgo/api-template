import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '@/shared/utils/AppError';

// Validation schema for creating/updating gold prices
const createGoldPriceSchema = Joi.array().items(
  Joi.object({
    name: Joi.string().required().messages({
      'any.required': 'Gold type name is required',
    }),
    buy_price: Joi.number().positive().allow(null).required().messages({
      'number.base': 'Buy price must be a number',
      'number.positive': 'Buy price must be greater than 0',
      'any.required': 'Buy price is required',
    }),
    sell_price: Joi.number().positive().allow(null).required().messages({
      'number.base': 'Sell price must be a number',
      'number.positive': 'Sell price must be greater than 0',
      'any.required': 'Sell price is required',
    }),
    unit: Joi.string().optional(),
    buy_trend: Joi.string().allow(null).valid('up', 'down', 'none').optional(),
    sell_trend: Joi.string().allow(null).valid('up', 'down', 'none').optional()
  })
).min(1).messages({
  'array.min': 'At least one gold price entry is required',
});

// Validation schema for creating PricesGold
const createPricesGoldSchema = Joi.array().items(
  Joi.object({
    date: Joi.date().required().messages({
      'date.base': 'Date must be a valid date',
      'any.required': 'Date is required',
    }),
    buy: Joi.number().integer().positive().required().messages({
      'number.base': 'Buy price must be a number',
      'number.integer': 'Buy price must be an integer',
      'number.positive': 'Buy price must be greater than 0',
      'any.required': 'Buy price is required',
    }),
    cell: Joi.number().integer().positive().required().messages({
      'number.base': 'Cell price must be a number',
      'number.integer': 'Cell price must be an integer',
      'number.positive': 'Cell price must be greater than 0',
      'any.required': 'Cell price is required',
    }),
    status: Joi.number().integer().required().messages({
      'number.base': 'Status must be a number',
      'number.integer': 'Status must be an integer',
      'any.required': 'Status is required',
    }),
    change: Joi.string().optional().allow(''),
  })
).min(1).messages({
  'array.min': 'At least one PricesGold entry is required',
});

// Validation schema for gold price ID param
const goldPriceIdSchema = Joi.object({
  id: Joi.string().required().messages({
    'any.required': 'Gold price ID is required',
  }),
});

export const validateCreateGoldPrice = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = createGoldPriceSchema.validate(req.body);
  console.log('Validated body:', error);
  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }
 
  next();
};

export const validateCreatePricesGold = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = createPricesGoldSchema.validate(req.body);
  console.log('Validated PricesGold body:', error);
  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }
 
  next();
};

export const validateGoldPriceIdParam = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = goldPriceIdSchema.validate(req.params);

  if (error) {
    throw new ValidationError(error.details?.[0]?.message || 'Validation error');
  }

 next();
};
