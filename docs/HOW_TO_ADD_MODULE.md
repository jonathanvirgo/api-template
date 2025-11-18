# Hướng Dẫn Thêm Module Mới

## Tổng Quan

Dự án sử dụng kiến trúc module pattern, mỗi module được tổ chức theo cấu trúc:

```
src/modules/[module-name]/
├── controllers/     # Xử lý HTTP requests/responses
├── services/        # Business logic
├── routes/          # Định nghĩa routes
└── validators/      # Validation schemas (optional)
```

## Bước 1: Tạo Cấu Trúc Thư Mục

```bash
mkdir -p src/modules/[module-name]/controllers
mkdir -p src/modules/[module-name]/services
mkdir -p src/modules/[module-name]/routes
mkdir -p src/modules/[module-name]/validators  # Optional
```

## Bước 2: Tạo Service Layer

File: `src/modules/[module-name]/services/[module]Service.ts`

```typescript
import { PrismaClient } from '@prisma/client';
import { logger } from '@/shared/utils/logger';
import { NotFoundError } from '@/shared/utils/AppError';

const prisma = new PrismaClient();

export class [Module]Service {
  /**
   * Get all items
   */
  static async getAll(filters: any) {
    const items = await prisma.[model].findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
    });

    return items;
  }

  /**
   * Get item by ID
   */
  static async getById(id: number) {
    const item = await prisma.[model].findUnique({
      where: { id },
    });

    if (!item) {
      throw new NotFoundError('[Model] not found');
    }

    return item;
  }

  /**
   * Create new item
   */
  static async create(data: any) {
    const item = await prisma.[model].create({
      data,
    });

    logger.info('[Model] created', { id: item.id });
    return item;
  }

  /**
   * Update item
   */
  static async update(id: number, data: any) {
    const item = await prisma.[model].update({
      where: { id },
      data,
    });

    logger.info('[Model] updated', { id: item.id });
    return item;
  }

  /**
   * Delete item
   */
  static async delete(id: number) {
    await prisma.[model].delete({
      where: { id },
    });

    logger.info('[Model] deleted', { id });
  }
}
```

## Bước 3: Tạo Controller Layer

File: `src/modules/[module-name]/controllers/[module]Controller.ts`

```typescript
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '@/shared/types';
import { [Module]Service } from '../services/[module]Service';

export class [Module]Controller {
  /**
   * Get all items
   */
  static async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const items = await [Module]Service.getAll(req.query);

      res.status(200).json({
        success: true,
        message: 'Items retrieved successfully',
        data: items,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get item by ID
   */
  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const item = await [Module]Service.getById(Number(id));

      res.status(200).json({
        success: true,
        message: 'Item retrieved successfully',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create new item
   */
  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const item = await [Module]Service.create(req.body);

      res.status(201).json({
        success: true,
        message: 'Item created successfully',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update item
   */
  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const item = await [Module]Service.update(Number(id), req.body);

      res.status(200).json({
        success: true,
        message: 'Item updated successfully',
        data: item,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete item
   */
  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await [Module]Service.delete(Number(id));

      res.status(200).json({
        success: true,
        message: 'Item deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
```

## Bước 4: Tạo Routes

File: `src/modules/[module-name]/routes/[module]Routes.ts`

```typescript
import { Router } from 'express';
import { [Module]Controller } from '../controllers/[module]Controller';
import { authenticate, requireAdmin } from '@/shared/middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @route GET /api/v1/[module]
 * @desc Get all items
 * @access Private
 */
router.get('/', [Module]Controller.getAll);

/**
 * @route GET /api/v1/[module]/:id
 * @desc Get item by ID
 * @access Private
 */
router.get('/:id', [Module]Controller.getById);

/**
 * @route POST /api/v1/[module]
 * @desc Create new item
 * @access Private (Admin only)
 */
router.post('/', requireAdmin, [Module]Controller.create);

/**
 * @route PUT /api/v1/[module]/:id
 * @desc Update item
 * @access Private (Admin only)
 */
router.put('/:id', requireAdmin, [Module]Controller.update);

/**
 * @route DELETE /api/v1/[module]/:id
 * @desc Delete item
 * @access Private (Admin only)
 */
router.delete('/:id', requireAdmin, [Module]Controller.delete);

export default router;
```

## Bước 5: Tạo Validators (Optional)

File: `src/modules/[module-name]/validators/[module]Validators.ts`

```typescript
import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { ValidationError } from '@/shared/utils/AppError';

const createSchema = Joi.object({
  name: Joi.string().required(),
  description: Joi.string().optional(),
  // Add more fields...
});

const updateSchema = Joi.object({
  name: Joi.string().optional(),
  description: Joi.string().optional(),
  // Add more fields...
});

export const validateCreate = (req: Request, res: Response, next: NextFunction) => {
  const { error } = createSchema.validate(req.body);
  
  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return next(new ValidationError(errorMessage));
  }
  
  next();
};

export const validateUpdate = (req: Request, res: Response, next: NextFunction) => {
  const { error } = updateSchema.validate(req.body);
  
  if (error) {
    const errorMessage = error.details.map(detail => detail.message).join(', ');
    return next(new ValidationError(errorMessage));
  }
  
  next();
};
```

## Bước 6: Đăng Ký Routes trong `src/index.ts`

```typescript
// Import routes
import [module]Routes from '@/modules/[module-name]/routes/[module]Routes';

// API routes
const apiPrefix = `/api/${config.apiVersion}`;
app.use(`${apiPrefix}/[module]`, [module]Routes);
```

## Bước 7: Thêm Model vào Prisma Schema (Nếu cần)

File: `prisma/schema.prisma`

```prisma
model [Model] {
  id          Int      @id @default(autoincrement())
  name        String
  description String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@map("[table_name]")
}
```

Sau đó chạy:

```bash
yarn prisma db push
yarn prisma generate
```

## Bước 8: Tạo Tài Liệu Swagger

Thêm tài liệu Swagger cho các API endpoints trong file routes.

### 8.1. Cấu Trúc Cơ Bản

```typescript
/**
 * @swagger
 * /[module]/{id}:
 *   get:
 *     summary: Mô tả ngắn gọn về endpoint
 *     description: Mô tả chi tiết về endpoint (optional)
 *     tags: [Tag Name]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID của item
 *     responses:
 *       '200':
 *         description: Thành công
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
 *             examples:
 *               success:
 *                 value:
 *                   success: true
 *                   message: "Item retrieved successfully"
 *                   data: { id: 1, name: "Example" }
 *       '404':
 *         description: Không tìm thấy
 */
router.get('/:id', [Module]Controller.getById);
```

### 8.2. Ví Dụ GET Endpoint (Public)

```typescript
/**
 * @swagger
 * /gold-prices/latest:
 *   get:
 *     summary: Lấy giá vàng mới nhất
 *     description: Lấy giá vàng mới nhất cho tất cả các loại vàng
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
 *                         type: integer
 *                       gold_type_id:
 *                         type: integer
 *                       date:
 *                         type: string
 *                         format: date
 *                       buy_price:
 *                         type: integer
 *                       sell_price:
 *                         type: integer
 *                       gold_types:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: integer
 *                           name:
 *                             type: string
 *                           unit:
 *                             type: string
 */
router.get('/latest', GoldPriceController.getLatestPrices);
```

### 8.3. Ví Dụ POST Endpoint (Với Authentication)

```typescript
/**
 * @swagger
 * /gold-prices:
 *   post:
 *     summary: Tạo hoặc cập nhật giá vàng
 *     description: Tạo hoặc cập nhật giá vàng cho ngày hôm nay (chỉ Admin)
 *     tags: [Gold Prices]
 *     security:
 *       - bearerAuth: []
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
 *                   description: Đơn vị
 *                   example: "chỉ"
 *           example:
 *             - name: "SJC 1L"
 *               buy_price: 7500000
 *               sell_price: 7600000
 *               unit: "chỉ"
 *             - name: "SJC 5c"
 *               buy_price: 7480000
 *               sell_price: 7580000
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
 *       401:
 *         description: Chưa đăng nhập
 *       403:
 *         description: Không có quyền truy cập
 */
router.post('/', requireAdmin, GoldPriceController.createOrUpdatePrices);
```

### 8.4. Ví Dụ GET với Parameters

```typescript
/**
 * @swagger
 * /users:
 *   get:
 *     summary: Lấy danh sách người dùng
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Số trang
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Số lượng kết quả mỗi trang
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Tìm kiếm theo tên hoặc email
 *       - in: query
 *         name: active
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *         description: Lọc theo trạng thái (0=inactive, 1=active)
 *     responses:
 *       200:
 *         description: Thành công
 */
router.get('/', UserController.getAll);
```

### 8.5. Ví Dụ DELETE Endpoint

```typescript
/**
 * @swagger
 * /gold-prices/{id}:
 *   delete:
 *     summary: Xóa giá vàng
 *     tags: [Gold Prices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID của giá vàng cần xóa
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
 *       401:
 *         description: Chưa đăng nhập
 *       403:
 *         description: Không có quyền truy cập
 *       404:
 *         description: Không tìm thấy
 */
router.delete('/:id', requireAdmin, GoldPriceController.delete);
```

### 8.6. Thêm Tag Mới vào Swagger Config

Nếu module của bạn cần tag mới, thêm vào `src/config/swagger.ts`:

```typescript
tags: [
  {
    name: 'Authentication',
    description: 'API xác thực người dùng',
  },
  {
    name: 'Gold Prices',  // Tag mới
    description: 'API quản lý giá vàng',
  },
  // ... các tags khác
],
```

### 8.7. Các Lưu Ý Quan Trọng

1. **Tags**: Sử dụng tags để nhóm các endpoints liên quan
2. **Security**: Thêm `security: - bearerAuth: []` cho endpoints cần authentication
3. **Examples**: Luôn cung cấp examples cho request body và responses
4. **Descriptions**: Viết mô tả rõ ràng, dễ hiểu
5. **Status Codes**: Liệt kê tất cả các status codes có thể (200, 201, 400, 401, 403, 404, 500)
6. **Data Types**: Sử dụng đúng data types (string, integer, boolean, array, object)
7. **Required Fields**: Đánh dấu rõ các fields bắt buộc trong requestBody

### 8.8. Kiểm Tra Tài Liệu

Sau khi thêm Swagger comments:

1. Khởi động server: `yarn dev`
2. Truy cập: `http://localhost:3000/api/v1/api-docs`
3. Kiểm tra xem endpoints của bạn đã xuất hiện chưa
4. Test thử các endpoints trực tiếp trên Swagger UI

## Bước 9: Viết Unit Tests

### 9.1. Cấu Trúc Thư Mục Tests

Mỗi module cần có folder `tests` với cấu trúc:

```
src/modules/[module-name]/
├── controllers/
├── services/
├── routes/
├── validators/
└── tests/                    # Folder tests
    ├── unit/
    │   ├── [module].service.test.ts
    │   ├── [module].controller.test.ts
    │   └── [module].routes.test.ts
    └── fixtures/             # Mock data
        └── [module].fixtures.ts
```

### 9.2. Cài Đặt Jest

Jest đã được cài đặt trong project. Kiểm tra `package.json`:

```json
{
  "devDependencies": {
    "jest": "^29.7.0",
    "ts-jest": "^29.1.1",
    "@types/jest": "^29.5.8"
  }
}
```

### 9.3. Jest Configuration

File `jest.config.js` đã được cấu hình:

```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/index.ts',
  ],
};
```

### 9.4. Viết Service Tests

File: `src/modules/[module-name]/tests/unit/[module].service.test.ts`

```typescript
import { [Module]Service } from '../../services/[module]Service';
import { PrismaClient } from '@prisma/client';

// Mock Prisma
jest.mock('@prisma/client');

describe('[Module]Service', () => {
  let mockPrisma: jest.Mocked<PrismaClient>;

  beforeEach(() => {
    mockPrisma = {
      [model]: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    } as any;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all items', async () => {
      const mockItems = [
        { id: 1, name: 'Item 1' },
        { id: 2, name: 'Item 2' },
      ];

      mockPrisma.[model].findMany.mockResolvedValue(mockItems);

      const result = await [Module]Service.getAll({});

      expect(result).toEqual(mockItems);
      expect(mockPrisma.[model].findMany).toHaveBeenCalled();
    });
  });

  describe('getById', () => {
    it('should return item by id', async () => {
      const mockItem = { id: 1, name: 'Item 1' };

      mockPrisma.[model].findUnique.mockResolvedValue(mockItem);

      const result = await [Module]Service.getById(1);

      expect(result).toEqual(mockItem);
      expect(mockPrisma.[model].findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });

    it('should throw NotFoundError when item not found', async () => {
      mockPrisma.[model].findUnique.mockResolvedValue(null);

      await expect([Module]Service.getById(999)).rejects.toThrow('not found');
    });
  });

  describe('create', () => {
    it('should create new item', async () => {
      const newItem = { id: 1, name: 'New Item' };
      const createData = { name: 'New Item' };

      mockPrisma.[model].create.mockResolvedValue(newItem);

      const result = await [Module]Service.create(createData);

      expect(result).toEqual(newItem);
      expect(mockPrisma.[model].create).toHaveBeenCalledWith({
        data: createData,
      });
    });
  });

  describe('update', () => {
    it('should update item', async () => {
      const updatedItem = { id: 1, name: 'Updated Item' };
      const updateData = { name: 'Updated Item' };

      mockPrisma.[model].update.mockResolvedValue(updatedItem);

      const result = await [Module]Service.update(1, updateData);

      expect(result).toEqual(updatedItem);
      expect(mockPrisma.[model].update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: updateData,
      });
    });
  });

  describe('delete', () => {
    it('should delete item', async () => {
      mockPrisma.[model].delete.mockResolvedValue({ id: 1 });

      await [Module]Service.delete(1);

      expect(mockPrisma.[model].delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });
    });
  });
});
```

### 9.5. Viết Controller Tests

File: `src/modules/[module-name]/tests/unit/[module].controller.test.ts`

```typescript
import { [Module]Controller } from '../../controllers/[module]Controller';
import { [Module]Service } from '../../services/[module]Service';
import { Request, Response, NextFunction } from 'express';

jest.mock('../../services/[module]Service');

describe('[Module]Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      query: {},
      params: {},
      body: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAll', () => {
    it('should return all items with 200 status', async () => {
      const mockItems = [{ id: 1, name: 'Item 1' }];

      jest.spyOn([Module]Service, 'getAll').mockResolvedValue(mockItems);

      await [Module]Controller.getAll(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Items retrieved successfully',
        data: mockItems,
      });
    });

    it('should call next with error on exception', async () => {
      const error = new Error('Database error');

      jest.spyOn([Module]Service, 'getAll').mockRejectedValue(error);

      await [Module]Controller.getAll(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockNext).toHaveBeenCalledWith(error);
    });
  });

  describe('getById', () => {
    it('should return item by id with 200 status', async () => {
      const mockItem = { id: 1, name: 'Item 1' };
      mockReq.params = { id: '1' };

      jest.spyOn([Module]Service, 'getById').mockResolvedValue(mockItem);

      await [Module]Controller.getById(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item retrieved successfully',
        data: mockItem,
      });
    });
  });

  describe('create', () => {
    it('should create new item with 201 status', async () => {
      const newItem = { id: 1, name: 'New Item' };
      mockReq.body = { name: 'New Item' };

      jest.spyOn([Module]Service, 'create').mockResolvedValue(newItem);

      await [Module]Controller.create(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item created successfully',
        data: newItem,
      });
    });
  });

  describe('update', () => {
    it('should update item with 200 status', async () => {
      const updatedItem = { id: 1, name: 'Updated Item' };
      mockReq.params = { id: '1' };
      mockReq.body = { name: 'Updated Item' };

      jest.spyOn([Module]Service, 'update').mockResolvedValue(updatedItem);

      await [Module]Controller.update(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item updated successfully',
        data: updatedItem,
      });
    });
  });

  describe('delete', () => {
    it('should delete item with 200 status', async () => {
      mockReq.params = { id: '1' };

      jest.spyOn([Module]Service, 'delete').mockResolvedValue(undefined);

      await [Module]Controller.delete(
        mockReq as Request,
        mockRes as Response,
        mockNext
      );

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Item deleted successfully',
      });
    });
  });
});
```

### 9.6. Chạy Tests

```bash
# Chạy tất cả tests
yarn test

# Chạy tests ở chế độ watch
yarn test:watch

# Chạy tests với coverage report
yarn test --coverage

# Chạy tests cho một file cụ thể
yarn test src/modules/[module-name]/tests/unit/[module].service.test.ts
```

### 9.7. Các Lưu Ý Quan Trọng

1. **Mock Prisma**: Luôn mock Prisma client để tránh kết nối database thực
2. **Mock Services**: Khi test Controller, mock Service layer
3. **Test Coverage**: Cố gắng đạt ít nhất 80% code coverage
4. **Fixtures**: Tạo file fixtures để tái sử dụng mock data
5. **Async/Await**: Sử dụng `async/await` trong tests
6. **Error Cases**: Luôn test cả happy path và error cases
7. **Isolation**: Mỗi test phải độc lập, không phụ thuộc vào test khác

## Checklist

- [ ] Tạo cấu trúc thư mục
- [ ] Tạo Service layer
- [ ] Tạo Controller layer
- [ ] Tạo Routes
- [ ] Tạo Validators (optional)
- [ ] Đăng ký routes trong index.ts
- [ ] Thêm model vào Prisma (nếu cần)
- [ ] **Thêm tài liệu Swagger cho tất cả endpoints**
- [ ] **Viết Unit Tests cho Service, Controller, Routes**
- [ ] Test các endpoints trên Swagger UI
- [ ] Kiểm tra tài liệu Swagger hiển thị đúng
- [ ] Chạy `yarn test` để kiểm tra tất cả tests pass

## Ví Dụ Thực Tế

Xem các module có sẵn:
- `src/modules/auth` - Authentication module (có Swagger docs đầy đủ)
- `src/modules/user` - User management module (có Swagger docs đầy đủ)
- `src/modules/gold` - Gold calculation & prediction (có Swagger docs đầy đủ)
- `src/modules/logs` - API logging module
