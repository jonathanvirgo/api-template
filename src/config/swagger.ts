import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config';
import path from 'path';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Kamgift API Documentation',
      version: '1.0.0',
      description: 'API documentation for Kamgift - Gold Price Prediction Game & Calculation',
      contact: {
        name: 'API Support',
        email: 'support@kamgift.com',
      },
    },
    tags: [
      {
        name: 'Authentication',
        description: 'API xác thực người dùng (đăng ký, đăng nhập, refresh token, logout)',
      },
      {
        name: 'User Management',
        description: 'API quản lý người dùng (CRUD, profile)',
      },
      {
        name: 'Gold Prices',
        description: 'API quản lý giá vàng (CRUD giá vàng theo ngày)',
      },
      {
        name: 'Gold Calculation',
        description: 'API tính toán giá trị vàng và lấy giá vàng hiện tại/lịch sử',
      },
      {
        name: 'Gold Prediction Game',
        description: 'API game dự đoán giá vàng (dự đoán, xếp hạng, phần quà)',
      },
      {
        name: 'Logs',
        description: 'API quản lý logs hệ thống',
      },
    ],
    servers: [
      {
        url: `http://localhost:${config.port}/api/${config.apiVersion}`,
        description: 'Local server',
      },
      {
        url: `https://dev.baotinmanhhai.kamgift.vn/api/${config.apiVersion}`,
        description: 'Development server',
      },
      {
        url: `https://baotinmanhhai.kamgift.vn/api/${config.apiVersion}`,
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token',
        },
        apiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'Enter your API Key (can also be provided as query parameter: ?api_key=YOUR_KEY)',
        },
      }
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  }, 
  apis: [
    // Development: đọc từ source TypeScript files
    path.join(process.cwd(), 'src', 'modules', '**', 'routes', '*.ts'),
    // Production: đọc từ compiled JavaScript files  
    path.join(process.cwd(), 'dist', 'modules', '**', 'routes', '*.js'),
  ],
};

export const swaggerSpec = swaggerJsdoc(options);

