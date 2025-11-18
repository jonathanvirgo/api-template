import { Router, IRouter } from 'express';
import { AuthController } from '../controllers/authController';
import { authenticate } from '@/shared/middleware/auth';
import { validateRequest } from '@/shared/middleware/validation';
import { signupSchema, loginSchema, refreshTokenSchema, logoutSchema, logoutDeviceSchema } from '../validators/authValidators';

const router: IRouter = Router();

/**
 * @swagger
 * /auth/signup:
 *   post:
 *     summary: Đăng ký người dùng mới
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SignupRequest'
 *     responses:
 *       '201':
 *         description: Đăng ký thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "User created successfully"
 *       '400':
 *         description: Dữ liệu không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               validationError:
 *                 value:
 *                   success: false
 *                   message: "email must be a valid email"
 */
router.post('/signup', validateRequest(signupSchema), AuthController.signup);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Đăng nhập
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       '200':
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Login successful"
 *                   data:
 *                     user:
 *                       id: 1
 *                       email: "admin@example.com"
 *                       firstName: "Admin"
 *                       lastName: "User"
 *                       phone: "+84123456789"
 *                       avatar: null
 *                       status: "ACTIVE"
 *                       roleId: 1
 *                       lastLoginAt: "2025-10-23T10:00:00.000Z"
 *                       createdAt: "2025-10-23T10:00:00.000Z"
 *                       updatedAt: "2025-10-23T10:00:00.000Z"
 *                       role:
 *                         id: 1
 *                         name: "ADMIN"
 *                         description: "Administrator"
 *                     accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                     refreshToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       '401':
 *         description: Sai thông tin đăng nhập
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               invalidCredentials:
 *                 value:
 *                   success: false
 *                   message: "Invalid email or password"
 */
router.post('/login', validateRequest(loginSchema), AuthController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Làm mới access token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *             required:
 *               - refreshToken
 *     responses:
 *       '200':
 *         description: Làm mới token thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *             examples:
 *               success:
 *                 value:
 *                   accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.new..."
 *       '401':
 *         description: Refresh token không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               invalidToken:
 *                 value:
 *                   success: false
 *                   message: "Invalid or expired refresh token"
 */
router.post('/refresh', validateRequest(refreshTokenSchema), AuthController.refreshToken);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Đăng xuất
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         schema:
 *           type: string
 *         required: true
 *         description: Bearer token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *             required:
 *               - refreshToken
 *     responses:
 *       '200':
 *         description: Đăng xuất thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Logout successful"
 *       '401':
 *         description: Chưa đăng nhập
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               unauthorized:
 *                 value:
 *                   success: false
 *                   message: "Unauthorized"
 */
router.post('/logout', authenticate, validateRequest(logoutSchema), AuthController.logout);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Lấy thông tin người dùng hiện tại
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         schema:
 *           type: string
 *         required: true
 *         description: Bearer token
 *     responses:
 *       '200':
 *         description: Thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *             examples:
 *               success:
 *                 value:
 *                   id: 1
 *                   email: "admin@example.com"
 *                   firstName: "Admin"
 *                   lastName: "User"
 *                   phone: "+84123456789"
 *                   avatar: null
 *                   status: "ACTIVE"
 *                   roleId: 1
 *                   lastLoginAt: "2025-10-23T10:00:00.000Z"
 *                   createdAt: "2025-10-23T10:00:00.000Z"
 *                   updatedAt: "2025-10-23T10:00:00.000Z"
 *                   role:
 *                     id: 1
 *                     name: "ADMIN"
 *                     description: "Administrator"
 *       '401':
 *         description: Chưa đăng nhập
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               unauthorized:
 *                 value:
 *                   success: false
 *                   message: "Unauthorized"
 */
router.get('/me', authenticate, AuthController.getCurrentUser);

/**
 * @swagger
 * /auth/devices:
 *   get:
 *     summary: Lấy danh sách thiết bị đã đăng nhập
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         schema:
 *           type: string
 *         required: true
 *         description: Bearer token
 *     responses:
 *       '200':
 *         description: Thành công
 *       '401':
 *         description: Chưa đăng nhập
 */
router.get('/devices', authenticate, AuthController.getUserDevices);

/**
 * @swagger
 * /auth/logout-all:
 *   post:
 *     summary: Đăng xuất khỏi tất cả thiết bị
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         schema:
 *           type: string
 *         required: true
 *         description: Bearer token
 *     responses:
 *       '200':
 *         description: Đăng xuất thành công
 *       '401':
 *         description: Chưa đăng nhập
 */
router.post('/logout-all', authenticate, AuthController.logoutAllDevices);

/**
 * @swagger
 * /auth/logout-device/{token_id}:
 *   post:
 *     summary: Đăng xuất khỏi thiết bị cụ thể
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: Authorization
 *         schema:
 *           type: string
 *         required: true
 *         description: Bearer token
 *       - in: path
 *         name: token_id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Đăng xuất thành công
 *       '401':
 *         description: Chưa đăng nhập
 */
router.post('/logout/:token_id', authenticate, validateRequest(logoutDeviceSchema), AuthController.logoutDevice);


export default router;
