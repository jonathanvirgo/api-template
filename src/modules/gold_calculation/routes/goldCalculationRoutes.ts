import { Router, IRouter } from 'express';
import { GoldCalculationController } from '../controllers/goldCalculationController';
import {
  validateCalculateGold,
  validatePriceHistory,
  validateMonthlyAccumulation,
} from '../validators/goldCaculationValidators';
import { authenticate } from '@/shared/middleware/auth';
import { authenticateApiKey } from '@/shared/middleware/apiKeyAuth';

const router: IRouter = Router();

// ============ Gold Calculation Routes ============

/**
 * @swagger
 * /gold-caculation/calculate:
 *   post:
 *     summary: Calculate current gold value
 *     description: Calculates the current value of gold based on the purchase amount and purchase date. The API will return the quantity of gold purchased, its current value, and the profit/loss.
 *     tags: [Gold Calculation]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key'.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - purchase_date
 *             properties:
 *               amount:
 *                 type: number
 *                 format: float
 *                 description: Amount of money used to purchase gold (VND).
 *                 example: 100000000
 *               purchase_date:
 *                 type: string
 *                 format: date
 *                 description: Date of gold purchase (YYYY-MM-DD).
 *                 example: "2020-01-01"
 *     responses:
 *       200:
 *         description: Gold value calculated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Gold value calculated successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     purchase_info:
 *                       type: object
 *                       description: Information about the gold purchase.
 *                       properties:
 *                         amount:
 *                           type: number
 *                           format: float
 *                           example: 100000000
 *                           description: Initial amount spent on gold (VND).
 *                         purchase_date:
 *                           type: string
 *                           format: date
 *                           example: "2020-01-01"
 *                           description: Date when the gold was purchased.
 *                         buy_price:
 *                           type: number
 *                           format: float
 *                           example: 26540000
 *                           description: Gold buying price on the purchase date (VND/chi).
 *                         gold_quantity:
 *                           type: number
 *                           format: float
 *                           example: 3.7674
 *                           description: Quantity of gold purchased (chi).
 *                     current_info:
 *                       type: object
 *                       description: Current information about the gold value.
 *                       properties:
 *                         current_date:
 *                           type: string
 *                           format: date
 *                           example: "2024-10-24"
 *                           description: Current date.
 *                         sell_price:
 *                           type: number
 *                           format: float
 *                           example: 85000000
 *                           description: Current gold selling price (VND/chi).
 *                         total_value:
 *                           type: number
 *                           format: float
 *                           example: 320229000
 *                           description: Total current value of the purchased gold (VND).
 *                     profit:
 *                       type: object
 *                       description: Profit/loss details.
 *                       properties:
 *                         amount:
 *                           type: number
 *                           format: float
 *                           example: 220229000
 *                           description: Profit or loss amount (VND).
 *                         percentage:
 *                           type: number
 *                           format: float
 *                           example: 220.23
 *                           description: Profit or loss percentage (%).
 *       400:
 *         description: Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Invalid input data. Please check your request."
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Authentication required. Please provide a valid token."
 *       404:
 *         description: Gold price not found for the selected date
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Gold price data not found for the specified purchase date."
 */
router.post('/calculate', authenticateApiKey, validateCalculateGold, GoldCalculationController.calculateGoldValue);

/**
 * @swagger
 * /gold-caculation/prices/today:
 *   get:
 *     summary: Lấy giá vàng hôm nay
 *     description: Lấy giá vàng mua vào và bán ra của ngày hôm nay. Nếu chưa có giá hôm nay thì lấy giá gần nhất.
 *     tags: [Gold Calculation]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key' hoặc query parameter 'api_key'.
 *     responses:
 *       200:
 *         description: Lấy giá vàng thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Lấy giá vàng hôm nay thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         example: "2024-10-24"
 *                       buy_price:
 *                         type: number
 *                         example: 84000000
 *                         description: Giá mua vào (VND/chỉ)
 *                       sell_price:
 *                         type: number
 *                         example: 85000000
 *                         description: Giá bán ra (VND/chỉ)
 *                       status:
 *                         type: number
 *                         example: 1
 */
router.get('/prices/today',authenticateApiKey, GoldCalculationController.getTodayGoldPrices);

/**
 * @swagger
 * /gold-caculation/prices/history:
 *   get:
 *     summary: Lấy lịch sử giá vàng
 *     description: Lấy lịch sử giá vàng theo khoảng thời gian. Giới hạn 100 bản ghi gần nhất.
 *     tags: [Gold Calculation]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key' hoặc query parameter 'api_key'.
 *       - in: query
 *         name: from_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Ngày bắt đầu (YYYY-MM-DD)
 *         example: "2024-01-01"
 *       - in: query
 *         name: to_date
 *         schema:
 *           type: string
 *           format: date
 *         description: Ngày kết thúc (YYYY-MM-DD)
 *         example: "2024-10-24"
 *     responses:
 *       200:
 *         description: Lấy lịch sử giá vàng thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Lấy lịch sử giá vàng thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         example: "2024-10-24"
 *                       buy_price:
 *                         type: number
 *                         example: 84000000
 *                       sell_price:
 *                         type: number
 *                         example: 85000000
 *                       status:
 *                         type: number
 *                         example: 1
 */
router.get('/prices/history',authenticateApiKey, validatePriceHistory, GoldCalculationController.getGoldPriceHistory);

/**
 * @swagger
 * /gold-caculation/update-price-changes:
 *   post:
 *     summary: Cập nhật trạng thái thay đổi giá vàng
 *     description: Tính toán và cập nhật trạng thái thay đổi giá vàng (up/down/none) cho tất cả các ngày trong database. So sánh giá bán (cell) với ngày liền kề trước đó.
 *     tags: [Gold Calculation]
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
 *       200:
 *         description: Cập nhật trạng thái thay đổi giá vàng thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Đã cập nhật trạng thái thay đổi giá vàng thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     total_records:
 *                       type: integer
 *                       example: 150
 *                       description: Tổng số bản ghi giá vàng
 *                     updated_count:
 *                       type: integer
 *                       example: 45
 *                       description: Số bản ghi đã được cập nhật
 *       401:
 *         description: Chưa xác thực
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Authentication required. Please provide a valid token."
 */
router.post('/update-price-changes', authenticate, GoldCalculationController.updateGoldPriceChanges);

/**
 * @swagger
 * /gold-caculation/monthly-accumulation:
 *   post:
 *     summary: Tính tích lũy vàng theo tháng
 *     description: Tính toán tổng số vàng tích lũy và giá trị hiện tại khi mỗi tháng đầu tư một số tiền cố định mua vàng từ ngày bắt đầu đến hiện tại. Giá vàng được lấy theo giá mua (buy) của từng tháng.
 *     tags: [Gold Calculation]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key' hoặc query parameter 'api_key'.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - monthly_amount
 *               - start_date
 *             properties:
 *               monthly_amount:
 *                 type: number
 *                 format: float
 *                 description: Số tiền mua vàng hàng tháng (VND).
 *                 example: 10000000
 *               start_date:
 *                 type: string
 *                 format: date
 *                 description: Ngày bắt đầu mua vàng (YYYY-MM-DD).
 *                 example: "2020-01-01"
 *     responses:
 *       200:
 *         description: Tính toán tích lũy vàng thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Tính toán tích lũy vàng hàng tháng thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     start_date:
 *                       type: string
 *                       format: date
 *                       example: "2020-01-01"
 *                       description: Ngày bắt đầu mua vàng
 *                     monthly_amount:
 *                       type: number
 *                       format: float
 *                       example: 10000000
 *                       description: Số tiền mua vàng hàng tháng (VND)
 *                     total_months:
 *                       type: integer
 *                       example: 58
 *                       description: Tổng số tháng đã mua vàng
 *                     total_invested:
 *                       type: number
 *                       format: float
 *                       example: 580000000
 *                       description: Tổng số tiền đã đầu tư (VND)
 *                     total_gold_quantity:
 *                       type: number
 *                       format: float
 *                       example: 25.5432
 *                       description: Tổng số vàng tích lũy (chỉ)
 *                     current_gold_price:
 *                       type: number
 *                       format: float
 *                       example: 85000000
 *                       description: Giá vàng hiện tại (VND/chỉ)
 *                     current_total_value:
 *                       type: number
 *                       format: float
 *                       example: 2171172000
 *                       description: Tổng giá trị hiện tại của vàng tích lũy (VND)
 *                     profit:
 *                       type: object
 *                       description: Thông tin lãi/lỗ
 *                       properties:
 *                         amount:
 *                           type: number
 *                           format: float
 *                           example: 1591172000
 *                           description: Số tiền lãi (VND)
 *                         percentage:
 *                           type: number
 *                           format: float
 *                           example: 274.34
 *                           description: Phần trăm lãi (%)
 *                     monthly_purchases:
 *                       type: array
 *                       description: Chi tiết mua vàng từng tháng
 *                       items:
 *                         type: object
 *                         properties:
 *                           month:
 *                             type: string
 *                             example: "2020-01"
 *                             description: Tháng mua (YYYY-MM)
 *                           purchase_date:
 *                             type: string
 *                             format: date
 *                             example: "2020-01-01"
 *                             description: Ngày có giá vàng được sử dụng
 *                           amount:
 *                             type: number
 *                             format: float
 *                             example: 10000000
 *                             description: Số tiền mua (VND)
 *                           buy_price:
 *                             type: number
 *                             format: float
 *                             example: 45000000
 *                             description: Giá mua vàng (VND/chỉ)
 *                           gold_quantity:
 *                             type: number
 *                             format: float
 *                             example: 0.2222
 *                             description: Số chỉ vàng mua được
 *       400:
 *         description: Dữ liệu đầu vào không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Số tiền mua vàng hàng tháng phải lớn hơn 0"
 *       401:
 *         description: Chưa xác thực
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Authentication required. Please provide a valid token."
 *       404:
 *         description: Không tìm thấy dữ liệu giá vàng
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Không tìm thấy giá vàng hiện tại"
 */
router.post('/monthly-accumulation', authenticateApiKey, validateMonthlyAccumulation, GoldCalculationController.calculateMonthlyAccumulation);

export default router;
