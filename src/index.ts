import express, {Express} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

import { config } from '@/config/config';
import { swaggerSpec } from '@/config/swagger';
import { logger } from '@/shared/utils/logger';
import { errorHandler } from '@/shared/middleware/errorHandler';
import { requestLogger } from '@/shared/middleware/requestLogger';
import { apiLogger } from '@/shared/middleware/apiLogger';

// Import routes
import authRoutes from '@/modules/auth/routes/authRoutes';
import userRoutes from '@/modules/user/routes/userRoutes';
import logRoutes from '@/modules/log/routes/logRoutes';
import goldCalculationRoutes from '@/modules/gold_calculation/routes/goldCalculationRoutes';
import goldPriceRoutes from '@/modules/gold_price/routes/goldPriceRoutes';
import goldPredictionRoutes from '@/modules/gold_predictions/routes/goldPredictionRoutes';
import kamRoutes from '@/modules/kam/routes/kamRoutes';

// Environment variables are loaded in config.ts 

const app: Express = express();
 
// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.maxRequests,
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression() as any);

// Request logging
app.use(requestLogger);

// API logging to database (after request logger)
app.use(apiLogger);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
  });
});


// API routes
const apiPrefix = `/api/${config.apiVersion}`;

// API Documentation
app.use(`${apiPrefix}/api-docs`, swaggerUi.serve as any, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'API Documentation',
}) as any);

app.use(`${apiPrefix}/auth`, authRoutes);
app.use(`${apiPrefix}/users`, userRoutes);
app.use(`${apiPrefix}/logs`, logRoutes);
app.use(`${apiPrefix}/gold-caculation`, goldCalculationRoutes);
app.use(`${apiPrefix}/gold-prices`, goldPriceRoutes);
app.use(`${apiPrefix}/predictions`, goldPredictionRoutes);
app.use(`${apiPrefix}/kam`, kamRoutes);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
  });
});

// Global error handler
app.use(errorHandler);

// Start server
const PORT = config.port || 3000;

app.listen(PORT, () => {
  logger.info(`🚀 Server is running on port ${PORT}`);
  logger.info(`📝 Environment: ${config.nodeEnv}`);
  logger.info(`🔗 API Base URL: http://localhost:${PORT}${apiPrefix}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

export default app;
