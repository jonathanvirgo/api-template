import Joi from 'joi';

export const signupSchema = {
  body: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters long',
      'any.required': 'Password is required',
    }),
    name: Joi.string().required().messages({
      'any.required': 'Name is required',
    }),
    fullname: Joi.string().optional(),
    phone: Joi.string().optional(),
    device_name: Joi.string().optional(),
  }),
};

export const loginSchema = {
  body: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required',
    }),
    device_name: Joi.string().optional(),
  }),
};

export const refreshTokenSchema = {
  body: Joi.object({
    refresh_token: Joi.string().required().messages({
      'any.required': 'Refresh token is required',
    }),
  }),
};

export const logoutSchema = {
  body: Joi.object({
    refreshToken: Joi.string().required().messages({
      'any.required': 'Refresh token is required',
    }),
  }),
};

export const logoutDeviceSchema = {
  params: Joi.object({
    token_id: Joi.string().required().messages({
      'any.required': 'Token ID is required',
    }),
  }),
};
