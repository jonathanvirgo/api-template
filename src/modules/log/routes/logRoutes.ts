import { Router, IRouter } from 'express';
import { LogController } from '../controllers/logController';
import { authenticate, requireAdmin } from '@/shared/middleware/auth';
import { validateLogQuery, validateLogStatsQuery, validateLogIdParam, validateCleanupLogs } from '../validators/logValidators';

const router: IRouter = Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

/**
 * @route GET /api/v1/logs
 * @desc Get all logs with pagination and filters
 * @access Private (Admin only)
 */
router.get('/', validateLogQuery, LogController.getLogs);

/**
 * @route GET /api/v1/logs/stats
 * @desc Get log statistics
 * @access Private (Admin only)
 */
router.get('/stats', validateLogStatsQuery, LogController.getLogStats);

/**
 * @route GET /api/v1/logs/:id
 * @desc Get log by ID
 * @access Private (Admin only)
 */
router.get('/:id', validateLogIdParam, LogController.getLogById);

/**
 * @route POST /api/v1/logs/cleanup
 * @desc Cleanup old logs
 * @access Private (Admin only)
 */
router.post('/cleanup', validateCleanupLogs, LogController.cleanupLogs);

/**
 * @route DELETE /api/v1/logs
 * @desc Delete all logs
 * @access Private (Admin only)
 */
router.delete('/', LogController.deleteAllLogs);

export default router;

