import { Router, IRouter } from 'express';
import KamController from '../controllers/kamController';
import { authenticateKam } from '@/shared/middleware/auth';

const router: IRouter = Router();

/**
 * @swagger
 * /kam-token:
 *   get:
 *     summary: Verify a Kam token and return decoded payload
 *     tags: [Kam]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Token valid
 *       '401':
 *         description: Unauthorized or invalid token
 */
// All routes here use the authenticateKam middleware which expects Authorization header
router.get('/check-token', authenticateKam, KamController.verifyToken);

export default router;
