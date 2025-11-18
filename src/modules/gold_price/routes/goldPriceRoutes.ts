import { Router, IRouter } from 'express';
import { GoldPriceController } from '../controllers/goldPriceController';
import { authenticateApiKey } from '@/shared/middleware/apiKeyAuth';
import { validateCreateGoldPrice, validateCreatePricesGold, validateGoldPriceIdParam } from '../validators/goldPriceValidators';

const router: IRouter = Router();

/**
 * @swagger
 * /gold-prices/latest:
 *   get:
 *     summary: Lấy giá vàng mới nhất
 *     description: Lấy giá vàng mới nhất cho tất cả các loại vàng. Endpoint này không yêu cầu authentication.
 *     tags: [Gold Prices]
 *     responses:
 *       200:
 *         description: Lấy dữ liệu thành công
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
 *                   example: "Latest gold prices retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         description: ID của bản ghi giá vàng
 *                       gold_type_id:
 *                         type: integer
 *                         description: ID loại vàng
 *                       date:
 *                         type: string
 *                         format: date
 *                         description: Ngày cập nhật giá
 *                       buy_price:
 *                         type: integer
 *                         description: Giá mua (VND)
 *                       sell_price:
 *                         type: integer
 *                         description: Giá bán (VND)
 *                       created_at:
 *                         type: string
 *                         format: date-time
 *                       updated_at:
 *                         type: string
 *                         format: date-time
 *                       gold_types:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *                             description: Tên loại vàng
 *                           unit:
 *                             type: string
 *                             description: Đơn vị (chỉ, lượng, etc.)
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Latest gold prices retrieved successfully"
 *                   data:
 *                     - id: "1"
 *                       gold_type_id: 1
 *                       date: "2025-10-27"
 *                       buy_price: 7500000
 *                       sell_price: 7600000
 *                       created_at: "2025-10-27T10:00:00.000Z"
 *                       updated_at: "2025-10-27T10:00:00.000Z"
 *                       gold_types:
 *                         id: 1
 *                         name: "SJC 1L"
 *                         unit: "chỉ"
 *                     - id: "2"
 *                       gold_type_id: 2
 *                       date: "2025-10-27"
 *                       buy_price: 7480000
 *                       sell_price: 7580000
 *                       created_at: "2025-10-27T10:00:00.000Z"
 *                       updated_at: "2025-10-27T10:00:00.000Z"
 *                       gold_types:
 *                         id: 2
 *                         name: "SJC 5c"
 *                         unit: "chỉ"
 */
router.get('/latest', GoldPriceController.getLatestPrices);

// All subsequent routes require API Key authentication
router.use(authenticateApiKey);

/**
 * @swagger
 * /gold-prices:
 *   post:
 *     summary: Tạo hoặc cập nhật giá vàng
 *     description: Tạo hoặc cập nhật giá vàng cho ngày hôm nay. Nếu loại vàng chưa tồn tại sẽ được tạo mới. Nếu giá vàng cho ngày hôm nay đã tồn tại sẽ được cập nhật. (Yêu cầu API Key)
 *     tags: [Gold Prices]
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
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - name
 *                 - buy_price
 *                 - sell_price
 *               properties:
 *                 name:
 *                   type: string
 *                   description: Tên loại vàng
 *                   example: "SJC 1L"
 *                 buy_price:
 *                   type: integer
 *                   description: Giá mua (VND)
 *                   example: 7500000
 *                 sell_price:
 *                   type: integer
 *                   description: Giá bán (VND)
 *                   example: 7600000
 *                 unit:
 *                   type: string
 *                   description: Đơn vị (mặc định là "chỉ")
 *                   example: "chỉ"
 *           example:
 *             - name: "SJC 1L"
 *               buy_price: 7500000
 *               sell_price: 7600000
 *               unit: "chỉ"
 *             - name: "SJC 5c"
 *               buy_price: 7480000
 *               sell_price: 7580000
 *               unit: "chỉ"
 *             - name: "SJC 2c"
 *               buy_price: 7470000
 *               sell_price: 7570000
 *     responses:
 *       201:
 *         description: Tạo/cập nhật thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Gold prices created or updated successfully"
 *                   data:
 *                     - id: "1"
 *                       gold_type_id: 1
 *                       date: "2025-10-27"
 *                       buy_price: 7500000
 *                       sell_price: 7600000
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       401:
 *         description: API Key không hợp lệ hoặc thiếu
 */
router.post('/', validateCreateGoldPrice, GoldPriceController.createOrUpdatePrices);
/**
 * @swagger
 * /gold-prices/prices-gold:
 *   post:
 *     summary: Tạo mới bảng giá PricesGold
 *     description: Tạo mới bản ghi trong bảng PricesGold. (Yêu cầu API Key)
 *     tags: [Gold Prices]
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
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - date
 *                 - buy
 *                 - cell
 *                 - status
 *               properties:
 *                 date:
 *                   type: string
 *                   format: date
 *                   description: Ngày cập nhật giá
 *                   example: "2025-10-27"
 *                 buy:
 *                   type: integer
 *                   description: Giá mua (VND)
 *                   example: 75000
 *                 cell:
 *                   type: integer
 *                   description: Giá bán (VND)
 *                   example: 7600000
 *                 status:
 *                   type: integer
 *                   description: Trạng thái
 *                   example: 1
 *                 change:
 *                   type: string
 *                   description: Thay đổi
 *                   example: "up"
 *           example:
 *             - date: "2025-10-27"
 *               buy: 7500000
 *               cell: 7600000
 *               status: 1
 *               change: "up"
 *               update_at: "2025-10-27"
 *             - date: "2025-10-27"
 *               buy: 7480000
 *               cell: 758000
 *               status: 1
 *     responses:
 *       201:
 *         description: Tạo mới thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         format: date
 *                         description: Ngày cập nhật giá
 *                       buy:
 *                         type: integer
 *                         description: Giá mua
 *                       cell:
 *                         type: integer
 *                         description: Giá bán
 *                       status:
 *                         type: integer
 *                         description: Trạng thái
 *                       change:
 *                         type: string
 *                         description: Thay đổi
 *                         example: "up | down | none"
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "PricesGold records created successfully"
 *                   data:
 *                       date: "2025-10-27"
 *                       buy: 7500000
 *                       cell: 7600000
 *                       status: 1
 *                       change: "up | down | none"
 *       400:
 *         description: Dữ liệu không hợp lệ
 *       401:
 *         description: API Key không hợp lệ hoặc thiếu
 */
router.post('/prices-gold', validateCreatePricesGold, GoldPriceController.createPricesGold);

/**
 * @swagger
 * /gold-prices/{id}:
 *   get:
 *     summary: Lấy thông tin giá vàng theo ID
 *     description: Lấy thông tin chi tiết của một bản ghi giá vàng theo ID (Yêu cầu API Key)
 *     tags: [Gold Prices]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key' hoặc query parameter 'api_key'.
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID của bản ghi giá vàng
 *         example: 1
 *     responses:
 *       200:
 *         description: Lấy dữ liệu thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     gold_type_id:
 *                       type: integer
 *                     date:
 *                       type: string
 *                       format: date
 *                     buy_price:
 *                       type: integer
 *                     sell_price:
 *                       type: integer
 *                     gold_types:
 *                       type: object
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Item retrieved successfully"
 *                   data:
 *                     id: "1"
 *                     gold_type_id: 1
 *                     date: "2025-10-27"
 *                     buy_price: 7500000
 *                     sell_price: 7600000
 *                     gold_types:
 *                       id: 1
 *                       name: "SJC 1L"
 *                       unit: "chỉ"
 *       401:
 *         description: API Key không hợp lệ hoặc thiếu
 *       404:
 *         description: Không tìm thấy bản ghi
 */
router.get('/detail/:id', validateGoldPriceIdParam, GoldPriceController.getById);

/**
 * @swagger
 * /gold-prices/{id}:
 *   delete:
 *     summary: Xóa bản ghi giá vàng
 *     description: Xóa một bản ghi giá vàng theo ID (Yêu cầu API Key)
 *     tags: [Gold Prices]
 *     security:
 *       - apiKeyAuth: []
 *     parameters:
 *       - in: header
 *         name: X-API-Key
 *         schema:
 *           type: string
 *         required: true
 *         description: API Key để xác thực. Có thể truyền qua header 'X-API-Key' hoặc query parameter 'api_key'.
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID của bản ghi giá vàng cần xóa
 *         example: 1
 *     responses:
 *       200:
 *         description: Xóa thành công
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
 *                   message: "Item deleted successfully"
 *       401:
 *         description: API Key không hợp lệ hoặc thiếu
 *       404:
 *         description: Không tìm thấy bản ghi
 */
router.delete('/:id', validateGoldPriceIdParam, GoldPriceController.delete);

export default router;
