# 🎁 API KamGift BTMH - Documentation

Hệ thống API quản lý hiện đại được xây dựng với Node.js, TypeScript, Express và Prisma ORM.

## 📚 Tài Liệu

- **[MODULES_GUIDE.md](./MODULES_GUIDE.md)** - Hướng dẫn sử dụng các module có sẵn
- **[HOW_TO_ADD_MODULE.md](./HOW_TO_ADD_MODULE.md)** - Hướng dẫn thêm module mới
- **[API_KEY_AUTHENTICATION.md](./API_KEY_AUTHENTICATION.md)** - Hướng dẫn sử dụng API Key authentication

## 🚀 Quick Start

### 1. Cài đặt dependencies

```bash
yarn install
```

### 2. Cấu hình database

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cập nhật DATABASE_URL trong `.env`:

```env
DATABASE_URL="mysql://username:password@localhost:3306/database_name"
```

### 3. Setup database

```bash
# Push schema to database
yarn prisma db push

# Generate Prisma Client
yarn prisma generate

# Seed sample data
yarn db:seed
```

### 4. Chạy server

```bash
# Development mode
yarn dev

# Production mode
yarn build
yarn start
```

Server sẽ chạy tại: `http://localhost:3000`

## 📖 API Documentation

Truy cập Swagger UI tại: `http://localhost:3000/api/v1/api-docs`

## 🔑 Tài Khoản Mẫu

```
Admin:   admin@example.com / password123
User:    user@example.com / password123
Account: account@example.com / password123
```

## 🏗️ Kiến Trúc

### Module Pattern

```
src/
├── config/              # Configuration files
├── modules/             # Feature modules
│   ├── auth/           # Authentication module
│   ├── user/           # User management module
│   └── logs/           # API logging module
├── shared/             # Shared utilities
│   ├── middleware/     # Express middleware
│   ├── utils/          # Utility functions
│   └── types/          # TypeScript types
└── index.ts            # Application entry point
```

### Database Schema

- **Role** - Quản lý roles (ADMIN, USER, ACCOUNT)
- **User** - Quản lý users với auto-increment ID
- **ApiLog** - Lưu trữ API request logs

## 🔐 Authentication

Hệ thống sử dụng JWT authentication với:
- **Access Token**: Thời hạn 24 giờ, lưu trong database
- **Refresh Token**: Thời hạn 7 ngày, dùng để làm mới access token

### Cách sử dụng

1. **Login** để nhận access token và refresh token
2. **Gửi access token** trong header `Authorization: Bearer <token>` cho các request tiếp theo
3. **Làm mới token** khi access token hết hạn bằng refresh token
4. **Logout** để xóa tokens khỏi database

## 📊 API Logging

Tất cả API requests được tự động ghi log vào database bao gồm:
- User ID (nếu authenticated)
- HTTP method và path
- Status code và response time
- IP address và User-Agent
- Request/Response body
- Error messages (nếu có)

### Quản lý Logs

```bash
# Xem logs (Admin only)
GET /api/v1/logs

# Xem thống kê
GET /api/v1/logs/stats

# Xóa logs cũ hơn 30 ngày
POST /api/v1/logs/cleanup
{
  "days": 30
}

# Xóa tất cả logs
DELETE /api/v1/logs
```

## 🛠️ Available Scripts

```bash
# Development
yarn dev              # Start dev server with hot reload

# Build
yarn build            # Compile TypeScript to JavaScript

# Production
yarn start                # Start production server

# Database
yarn db:seed          # Seed sample data
yarn prisma studio        # Open Prisma Studio (GUI)
yarn prisma db push       # Push schema changes to database
yarn prisma generate      # Generate Prisma Client

# Linting
yarn lint             # Run ESLint
yarn lint:fix         # Fix ESLint errors
```

## 🔧 Environment Variables

```env
# Server
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL="mysql://username:password@localhost:3306/database"

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FILE_PATH=./logs
```

## 📦 Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: MySQL
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Logging**: Winston
- **API Docs**: Swagger (swagger-jsdoc, swagger-ui-express)
- **Security**: Helmet, CORS, bcryptjs
- **Dev Tools**: ts-node-dev, ESLint, Prettier

## 🔒 Security Features

- ✅ JWT Authentication với access & refresh tokens
- ✅ Password hashing với bcryptjs
- ✅ Token validation trong database
- ✅ Helmet security headers
- ✅ CORS protection
- ✅ Rate limiting
- ✅ Input validation với Joi
- ✅ SQL injection protection (Prisma ORM)
- ✅ XSS protection
- ✅ Request logging

## 📝 Best Practices

1. **Separation of Concerns**: Controllers, Services, Routes riêng biệt
2. **Error Handling**: Centralized error handler
3. **Validation**: Input validation với Joi schemas
4. **Logging**: Winston logger cho development và production
5. **Type Safety**: TypeScript strict mode
6. **Code Organization**: Module pattern dễ maintain và scale
7. **API Documentation**: Swagger/OpenAPI documentation
8. **Database Migrations**: Prisma migrations
9. **Environment Config**: Centralized configuration
10. **Security**: Multiple layers of security

## 🤝 Contributing

1. Đọc [HOW_TO_ADD_MODULE.md](./HOW_TO_ADD_MODULE.md) để hiểu cách thêm module mới
2. Đọc [MODULES_GUIDE.md](./MODULES_GUIDE.md) để hiểu các module có sẵn
3. Follow coding conventions trong project
4. Test kỹ trước khi commit
5. Viết API documentation (Swagger comments)

## 📞 Support

Nếu cần hỗ trợ:
1. Xem [MODULES_GUIDE.md](./MODULES_GUIDE.md) để biết cách sử dụng
2. Xem [HOW_TO_ADD_MODULE.md](./HOW_TO_ADD_MODULE.md) để biết cách thêm module
3. Truy cập API docs tại `/api/v1/api-docs`
4. Xem logs trong `logs/` directory

## 📄 License

MIT License

---

**Happy Coding! 🚀**
