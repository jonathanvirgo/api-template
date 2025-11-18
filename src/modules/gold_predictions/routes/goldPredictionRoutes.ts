import { Router, IRouter } from 'express';
import { PredictionController } from '../controllers/predictionController';
import {
  validateCreatePrediction,
  validateMonthlyPredictions,
  validateLeaderboard,
  validateUpdateGoldPrice,
  validatePriceHistory,
} from '../validators/goldPredictionValidators';
import { authenticateKam } from '@/shared/middleware/auth';
import { authenticateApiKey } from '@/shared/middleware/apiKeyAuth';

const router: IRouter = Router();

// ============ Prediction Game Routes ============

/**
 * @swagger
 * /predictions:
 *   post:
 *     summary: Tạo dự đoán giá vàng
 *     description: User dự đoán giá vàng ngày mai sẽ tăng hay giảm. Mỗi ngày chỉ được dự đoán 1 lần.
 *     tags: [Gold Prediction Game]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - prediction
 *             properties:
 *               prediction:
 *                 type: string
 *                 enum: [up, down]
 *                 description: Dự đoán giá vàng tăng (up) hay giảm (down)
 *                 example: "up"
 *     responses:
 *       201:
 *         description: Dự đoán thành công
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
 *                   example: "Dự đoán thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     prediction_id:
 *                       type: number
 *                       example: 123
 *                     prediction:
 *                       type: string
 *                       example: "up"
 *                     prediction_date:
 *                       type: string
 *                       example: "2024-10-24"
 *                     stats:
 *                       type: object
 *                       properties:
 *                         total_predictions:
 *                           type: number
 *                           example: 1500
 *                           description: Tổng số người dự đoán hôm nay
 *                         up_count:
 *                           type: number
 *                           example: 900
 *                           description: Số người dự đoán tăng
 *                         down_count:
 *                           type: number
 *                           example: 600
 *                           description: Số người dự đoán giảm
 *                         up_percentage:
 *                           type: number
 *                           example: 60.0
 *                           description: Phần trăm người dự đoán tăng
 *                         down_percentage:
 *                           type: number
 *                           example: 40.0
 *                           description: Phần trăm người dự đoán giảm
 *       400:
 *         description: Dữ liệu không hợp lệ hoặc đã dự đoán hôm nay
 *       401:
 *         description: Chưa đăng nhập
 */
router.post('/', authenticateKam, validateCreatePrediction, PredictionController.createPrediction);

/**
 * @swagger
 * /predictions/me:
 *   get:
 *     summary: Lấy thông tin game của user
 *     description: Lấy thông tin cấp độ hiện tại, streak, số ngày dự đoán đúng, số lần dự đoán đúng liên tiếp của user.
 *     tags: [Gold Prediction Game]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lấy thông tin thành công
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
 *                   example: "Lấy thông tin game thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     current_level:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: number
 *                           example: 2
 *                         name:
 *                           type: string
 *                           example: "Đại hiệp bảo tín"
 *                         required_streak_days:
 *                           type: number
 *                           example: 6
 *                     next_level:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         id:
 *                           type: number
 *                           example: 3
 *                         name:
 *                           type: string
 *                           example: "Linh hồn của vàng"
 *                         required_streak_days:
 *                           type: number
 *                           example: 9
 *                     progress:
 *                       type: object
 *                       properties:
 *                         current_streak:
 *                           type: number
 *                           example: 7
 *                           description: Số ngày dự đoán đúng liên tiếp hiện tại
 *                         longest_streak:
 *                           type: number
 *                           example: 10
 *                           description: Số ngày dự đoán đúng liên tiếp dài nhất
 *                         total_correct_predictions:
 *                           type: number
 *                           example: 45
 *                           description: Tổng số lần dự đoán đúng
 *                         total_predictions:
 *                           type: number
 *                           example: 60
 *                           description: Tổng số lần dự đoán
 *       401:
 *         description: Chưa đăng nhập
 */
router.get('/me', authenticateKam, PredictionController.getUserGameInfo);

/**
 * @swagger
 * /predictions/monthly:
 *   get:
 *     summary: Lấy lịch sử dự đoán trong tháng
 *     description: Lấy lịch sử dự đoán của user trong 1 tháng cụ thể. Hiển thị từng ngày dự đoán đúng hay sai, giá vàng tăng hay giảm.
 *     tags: [Gold Prediction Game]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: year
 *         schema:
 *           type: integer
 *           minimum: 2020
 *           maximum: 2100
 *         description: Năm (mặc định là năm hiện tại)
 *         example: 2024
 *       - in: query
 *         name: month
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Tháng (mặc định là tháng hiện tại)
 *         example: 10
 *     responses:
 *       200:
 *         description: Lấy lịch sử thành công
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
 *                   example: "Lấy lịch sử dự đoán thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     year:
 *                       type: number
 *                       example: 2024
 *                     month:
 *                       type: number
 *                       example: 10
 *                     predictions:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           date:
 *                             type: string
 *                             example: "2024-10-15"
 *                           prediction:
 *                             type: string
 *                             enum: [up, down]
 *                             example: "up"
 *                           actual_result:
 *                             type: string
 *                             enum: [up, down, null]
 *                             nullable: true
 *                             example: "up"
 *                           is_correct:
 *                             type: boolean
 *                             nullable: true
 *                             example: true
 *                           price_change:
 *                             type: number
 *                             nullable: true
 *                             example: 500000
 *                             description: Chênh lệch giá vàng (VND)
 *       401:
 *         description: Chưa đăng nhập
 */
router.get('/monthly', authenticateKam, validateMonthlyPredictions, PredictionController.getUserMonthlyPredictions);

/**
 * @swagger
 * /predictions/check-today:
 *   get:
 *     summary: Kiểm tra xem user đã dự đoán ngày hôm nay hay chưa
 *     description: Kiểm tra user có dự đoán cho ngày mai (dựa vào token JWT) hay không.
 *     tags: [Gold Prediction Game]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Kiểm tra thành công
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
 *                   example: "Kiểm tra dự đoán thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     has_predicted_today:
 *                       type: boolean
 *                       example: true
 *                       description: true = đã dự đoán, false = chưa dự đoán
 *       401:
 *         description: Chưa đăng nhập
 */
router.get('/check-today', authenticateKam, PredictionController.checkTodayPrediction);

/**
 * @swagger
 * /predictions/leaderboard:
 *   get:
 *     summary: Lấy bảng xếp hạng dự đoán
 *     description: Lấy bảng xếp hạng top user có số ngày dự đoán đúng nhiều nhất, kèm theo tên, cấp độ hiện tại.
 *     tags: [Gold Prediction Game]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key'.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *           default: 100
 *         description: Số lượng user hiển thị
 *         example: 50
 *     responses:
 *       200:
 *         description: Lấy bảng xếp hạng thành công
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
 *                   example: "Lấy bảng xếp hạng thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       rank:
 *                         type: number
 *                         example: 1
 *                       user_name:
 *                         type: string
 *                         example: "Nguyễn Văn A"
 *                       total_correct_predictions:
 *                         type: number
 *                         example: 150
 *                         description: Số ngày dự đoán đúng
 *                       current_level:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: number
 *                             example: 3
 *                           name:
 *                             type: string
 *                             example: "Linh hồn của vàng"
 */
router.get('/leaderboard',authenticateApiKey, validateLeaderboard, PredictionController.getLeaderboard);

/**
 * @swagger
 * /predictions/rewards:
 *   get:
 *     summary: Lấy kho quà của user
 *     description: Lấy danh sách các phần quà mà user đã trúng từ game dự đoán giá vàng.
 *     tags: [Gold Prediction Game]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lấy kho quà thành công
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
 *                   example: "Lấy kho quà thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: number
 *                         example: 1
 *                       prize:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: number
 *                             example: 5
 *                           name:
 *                             type: string
 *                             example: "Voucher 100K"
 *                           description:
 *                             type: string
 *                             example: "Voucher giảm giá 100.000đ"
 *                           type:
 *                             type: string
 *                             enum: [voucher, gift, badge]
 *                             example: "voucher"
 *                           value:
 *                             type: string
 *                             example: "100000"
 *                       won_at:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-10-20T10:30:00Z"
 *                       is_claimed:
 *                         type: number
 *                         example: 0
 *                         description: 0 = chưa nhận, 1 = đã nhận
 *       401:
 *         description: Chưa đăng nhập
 */
router.get('/rewards', authenticateKam, PredictionController.getUserRewards);

/**
 * @swagger
 * /predictions/update-price:
 *   post:
 *     summary: Nhập giá vàng và cập nhật kết quả dự đoán
 *     description: API để admin nhập giá vàng ngày hôm nay, tự động cập nhật kết quả dự đoán của users và trao thưởng cho những user đạt mốc.
 *     tags: [Gold Prediction Game - Admin]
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
 *               - date
 *               - buy
 *               - cell
 *               - status
 *             properties:
 *               date:
 *                 type: string
 *                 format: date
 *                 description: Ngày (YYYY-MM-DD)
 *                 example: "2024-10-29"
 *               buy:
 *                 type: integer
 *                 description: Giá mua vàng
 *                 example: 8500000
 *               cell:
 *                 type: integer
 *                 description: Giá bán vàng
 *                 example: 8600000
 *               status:
 *                 type: integer
 *                 description: Trạng thái (1=active, 0=inactive)
 *                 example: 1
 *               change:
 *                 type: string
 *                 description: Mô tả thay đổi
 *                 example: "+100000"
 *     responses:
 *       200:
 *         description: Cập nhật thành công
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
 *                   example: "Cập nhật giá vàng và kết quả dự đoán thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     gold_price:
 *                       type: object
 *                       description: Thông tin giá vàng đã lưu
 *                     updated_predictions:
 *                       type: number
 *                       example: 150
 *                       description: Số lượng dự đoán đã được cập nhật
 *                     awarded_users:
 *                       type: array
 *                       description: Danh sách users được trao thưởng
 *                       items:
 *                         type: object
 *                         properties:
 *                           user_id:
 *                             type: string
 *                           level_name:
 *                             type: string
 *                             example: "Đại hiệp bảo tín"
 *                           prize_name:
 *                             type: string
 *                             example: "Voucher 100K"
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       401:
 *         description: Chưa xác thực
 */
router.post('/update-price', authenticateApiKey, validateUpdateGoldPrice, PredictionController.updateGoldPrice);

export default router;
