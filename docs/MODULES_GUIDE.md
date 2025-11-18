# Hướng Dẫn Sử Dụng Các Module Có Sẵn

## Tổng Quan

Dự án hiện có 3 module chính:
1. **Auth Module** - Xác thực và quản lý phiên đăng nhập
2. **User Module** - Quản lý người dùng
3. **Logs Module** - Quản lý và theo dõi API logs

---

## 1. Auth Module

### Mô tả
Module xử lý authentication và authorization sử dụng JWT tokens.

### Endpoints

#### 1.1. Đăng ký (Signup)
```http
POST /api/v1/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+84123456789",
  "roleId": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      ...
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 1.2. Đăng nhập (Login)
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

#### 1.3. Làm mới token (Refresh Token)
```http
POST /api/v1/auth/refresh-token
Content-Type: application/json

{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 1.4. Đăng xuất (Logout)
```http
POST /api/v1/auth/logout
Authorization: Bearer <access_token>
```

#### 1.5. Lấy thông tin user hiện tại
```http
GET /api/v1/auth/me
Authorization: Bearer <access_token>
```

### Sử dụng trong Code

```typescript
import { AuthService } from '@/modules/auth/services/authService';

// Đăng ký user mới
const result = await AuthService.signup({
  email: 'user@example.com',
  password: 'password123',
  firstName: 'John',
  lastName: 'Doe',
  roleId: 2,
});

// Đăng nhập
const loginResult = await AuthService.login('user@example.com', 'password123');

// Làm mới token
const newTokens = await AuthService.refreshToken(refreshToken);

// Đăng xuất
await AuthService.logout(userId);

// Lấy thông tin user
const user = await AuthService.getCurrentUser(userId);
```

---

## 2. User Module

### Mô tả
Module quản lý CRUD operations cho users.

### Endpoints

#### 2.1. Lấy danh sách users
```http
GET /api/v1/users?page=1&limit=10&search=john&status=ACTIVE&roleId=2
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `page` (optional): Số trang (default: 1)
- `limit` (optional): Số items per page (default: 10)
- `search` (optional): Tìm kiếm theo email, firstName, lastName
- `status` (optional): ACTIVE | INACTIVE | SUSPENDED
- `roleId` (optional): Filter theo role ID

#### 2.2. Lấy user theo ID
```http
GET /api/v1/users/:id
Authorization: Bearer <access_token>
```

#### 2.3. Tạo user mới (Admin only)
```http
POST /api/v1/users
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "+84987654321",
  "roleId": 2
}
```

#### 2.4. Cập nhật user
```http
PUT /api/v1/users/:id
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "firstName": "Jane Updated",
  "lastName": "Smith Updated",
  "phone": "+84999999999",
  "status": "ACTIVE"
}
```

#### 2.5. Xóa user (Admin only)
```http
DELETE /api/v1/users/:id
Authorization: Bearer <access_token>
```

### Sử dụng trong Code

```typescript
import { UserService } from '@/modules/user/services/userService';

// Lấy danh sách users
const result = await UserService.getUsers({
  page: 1,
  limit: 10,
  search: 'john',
  status: 'ACTIVE',
  roleId: 2,
});

// Lấy user theo ID
const user = await UserService.getUserById(1);

// Tạo user mới
const newUser = await UserService.createUser({
  email: 'user@example.com',
  password: 'password123',
  firstName: 'John',
  lastName: 'Doe',
  roleId: 2,
});

// Cập nhật user
const updatedUser = await UserService.updateUser(1, {
  firstName: 'John Updated',
  status: 'ACTIVE',
});

// Xóa user
await UserService.deleteUser(1);
```

---

## 3. Logs Module

### Mô tả
Module quản lý API request logs, tự động ghi log mọi request vào database.

### Endpoints (Admin only)

#### 3.1. Lấy danh sách logs
```http
GET /api/v1/logs?page=1&limit=50&userId=1&method=GET&statusCode=200
Authorization: Bearer <admin_access_token>
```

**Query Parameters:**
- `page` (optional): Số trang
- `limit` (optional): Số items per page
- `userId` (optional): Filter theo user ID
- `method` (optional): GET | POST | PUT | DELETE
- `path` (optional): Filter theo path
- `statusCode` (optional): Filter theo status code
- `startDate` (optional): Từ ngày (ISO format)
- `endDate` (optional): Đến ngày (ISO format)

#### 3.2. Lấy log theo ID
```http
GET /api/v1/logs/:id
Authorization: Bearer <admin_access_token>
```

#### 3.3. Lấy thống kê logs
```http
GET /api/v1/logs/stats?startDate=2025-01-01&endDate=2025-12-31
Authorization: Bearer <admin_access_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalLogs": 1000,
    "successLogs": 950,
    "errorLogs": 50,
    "avgDuration": 125.5,
    "methodStats": [...],
    "statusCodeStats": [...]
  }
}
```

#### 3.4. Xóa logs cũ
```http
POST /api/v1/logs/cleanup
Authorization: Bearer <admin_access_token>
Content-Type: application/json

{
  "days": 30
}
```

#### 3.5. Xóa tất cả logs
```http
DELETE /api/v1/logs
Authorization: Bearer <admin_access_token>
```

### Sử dụng trong Code

```typescript
import { LogService } from '@/modules/logs/services/logService';

// Lấy logs
const result = await LogService.getLogs({
  page: 1,
  limit: 50,
  userId: 1,
  method: 'GET',
  statusCode: 200,
});

// Lấy log theo ID
const log = await LogService.getLogById(1);

// Xóa logs cũ hơn 30 ngày
const deletedCount = await LogService.cleanupLogs(30);

// Xóa tất cả logs
const totalDeleted = await LogService.deleteAllLogs();

// Lấy thống kê
const stats = await LogService.getLogStats(startDate, endDate);
```

---

## Middleware Có Sẵn

### 1. Authentication Middleware

```typescript
import { authenticate } from '@/shared/middleware/auth';

// Sử dụng trong routes
router.get('/protected', authenticate, controller.method);
```

### 2. Authorization Middleware

```typescript
import { requireAdmin, authorize } from '@/shared/middleware/auth';

// Chỉ admin
router.post('/admin-only', authenticate, requireAdmin, controller.method);

// Theo role IDs
router.post('/specific-roles', authenticate, authorize(1, 2), controller.method);
```

### 3. Validation Middleware

```typescript
import { validateRequest } from '@/shared/middleware/validateRequest';
import Joi from 'joi';

const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

router.post('/endpoint', validateRequest(schema), controller.method);
```

### 4. API Logger Middleware

Tự động được áp dụng cho tất cả requests trong `src/index.ts`.

---

## Utilities Có Sẵn

### 1. JWT Service

```typescript
import { JWTService } from '@/shared/utils/jwt';

// Generate token pair
const tokens = JWTService.generateTokenPair({
  userId: 1,
  email: 'user@example.com',
  roleId: 2,
  roleName: 'USER',
});

// Verify access token
const payload = JWTService.verifyAccessToken(token);

// Verify refresh token
const payload = JWTService.verifyRefreshToken(refreshToken);
```

### 2. Logger

```typescript
import { logger } from '@/shared/utils/logger';

logger.info('Info message', { userId: 1 });
logger.error('Error message', { error });
logger.warn('Warning message');
logger.debug('Debug message');
```

### 3. Custom Errors

```typescript
import {
  NotFoundError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
} from '@/shared/utils/AppError';

throw new NotFoundError('User not found');
throw new ValidationError('Invalid email format');
throw new UnauthorizedError('Invalid credentials');
throw new ForbiddenError('Access denied');
throw new ConflictError('Email already exists');
```

---

## Tài Khoản Mẫu

```
Admin:   admin@example.com / password123
User:    user@example.com / password123
Account: account@example.com / password123
```

---

## API Documentation

Truy cập Swagger UI tại: `http://localhost:3000/api/v1/api-docs`

