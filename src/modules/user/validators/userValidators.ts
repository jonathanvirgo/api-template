import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '@/shared/utils/AppError';

const createUserSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long',
    'any.required': 'Password is required',
  }),
  name: Joi.string().min(1).max(191).required().messages({
    'string.min': 'Name is required',
    'string.max': 'Name must not exceed 191 characters',
    'any.required': 'Name is required',
  }),
  fullname: Joi.string().min(1).max(200).optional().messages({
    'string.min': 'Full name cannot be empty',
    'string.max': 'Full name must not exceed 200 characters',
  }),
  phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).optional().messages({
    'string.pattern.base': 'Please provide a valid phone number',
  }),
  role_id: Joi.number().integer().required().messages({
    'any.required': 'Role ID is required',
  }),
  address: Joi.string().max(255).optional(),
  birthday: Joi.date().optional(),
  gender: Joi.number().integer().valid(0, 1, 2).optional().messages({
    'any.only': 'Gender must be 0 (other), 1 (male), or 2 (female)',
  }),
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(1).max(191).optional().messages({
    'string.min': 'Name cannot be empty',
    'string.max': 'Name must not exceed 191 characters',
  }),
  fullname: Joi.string().min(1).max(200).optional().messages({
    'string.min': 'Full name cannot be empty',
    'string.max': 'Full name must not exceed 200 characters',
  }),
  phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).optional().allow(null, '').messages({
    'string.pattern.base': 'Please provide a valid phone number',
  }),
  avatar: Joi.string().uri().optional().allow(null, '').messages({
    'string.uri': 'Avatar must be a valid URL',
  }),
  role_id: Joi.number().integer().optional().messages({
    'number.base': 'Role ID must be a number',
  }),
  active: Joi.number().integer().valid(0, 1).optional().messages({
    'any.only': 'Active must be 0 (inactive) or 1 (active)',
  }),
  password: Joi.string().min(6).optional().messages({
    'string.min': 'Password must be at least 6 characters long',
  }),
  address: Joi.string().max(255).optional(),
  birthday: Joi.date().optional(),
  gender: Joi.number().integer().valid(0, 1, 2).optional().messages({
    'any.only': 'Gender must be 0 (other), 1 (male), or 2 (female)',
  }),
});

const querySchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(100).optional().default(10),
  search: Joi.string().optional(),
  active: Joi.number().integer().valid(0, 1).optional(),
  role_id: Joi.number().integer().optional(),
});

const userIdParamSchema = Joi.object({
  id: Joi.string().required().messages({
    'any.required': 'User ID is required',
  }),
});

export const validateCreateUser = (req: Request, res: Response, next: NextFunction) => {
  const { error } = createUserSchema.validate(req.body);
  
  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return next(new ValidationError(errorMessage));
  }
  
  next();
};

export const validateUpdateUser = (req: Request, res: Response, next: NextFunction) => {
  const { error } = updateUserSchema.validate(req.body);
  
  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return next(new ValidationError(errorMessage));
  }
  
  next();
};

export const validateUserQuery = (req: Request, res: Response, next: NextFunction) => {
  const { error, value } = querySchema.validate(req.query);

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return next(new ValidationError(errorMessage));
  }

  // Replace query with validated values
  req.query = value;
  next();
};

export const validateUserIdParam = (req: Request, _res: Response, next: NextFunction) => {
  const { error } = userIdParamSchema.validate(req.params);

  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return next(new ValidationError(errorMessage));
  }

  next();
};
