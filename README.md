# 🎁 API KamGift BTMH

Hệ thống API quản lý hiện đại được xây dựng với Node.js, TypeScript, Express và Prisma ORM.

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue.svg)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-lightgrey.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0+-2D3748.svg)](https://www.prisma.io/)

## 🚀 Quick Start

```bash
# 1. Cài đặt dependencies
yarn install

# 2. Cấu hình database trong .env
cp .env.example .env
# Sửa DATABASE_URL trong .env

# 3. Setup database
yarn prisma db push
yarn prisma generate
yarn db:seed

# 4. Chạy server
yarn dev
```

Server sẽ chạy tại: `http://localhost:3000`

## 📖 Documentation

- **API Documentation**: `http://localhost:3000/api/v1/api-docs` (Swagger UI)
- **[Full Documentation](./docs/README.md)** - Tài liệu đầy đủ
- **[Modules Guide](./docs/MODULES_GUIDE.md)** - Hướng dẫn sử dụng modules
- **[How to Add Module](./docs/HOW_TO_ADD_MODULE.md)** - Hướng dẫn thêm module mới

## 🔑 Tài Khoản Mẫu

```
Admin:   admin@example.com / password123
User:    user@example.com / password123
Account: account@example.com / password123
```

## ✨ Features

- ✅ **Auto-increment IDs** - Sử dụng integer auto-increment cho tất cả models
- ✅ **JWT Authentication** - Access token (24h) + Refresh token (7d)
- ✅ **Token Storage** - Access tokens được lưu trong database và verify mỗi request
- ✅ **API Logging** - Tự động log tất cả requests vào database
- ✅ **User Management** - CRUD operations với role-based access
- ✅ **Role-based Authorization** - ADMIN, USER, ACCOUNT roles
- ✅ **API Documentation** - Swagger/OpenAPI tự động
- ✅ **Input Validation** - Joi schemas
- ✅ **Error Handling** - Centralized error handler
- ✅ **Security** - Helmet, CORS, Rate limiting, bcrypt
- ✅ **Logging** - Winston logger với file và console
- ✅ **TypeScript** - Full type safety
- ✅ **Modular Architecture** - Dễ maintain và scale

## 🏗️ Architecture

```
src/
├── config/              # Configuration (database, swagger, etc.)
├── modules/             # Feature modules
│   ├── auth/           # Authentication (signup, login, refresh, logout)
│   ├── user/           # User management (CRUD)
│   └── logs/           # API logging (view, cleanup, stats)
├── shared/             # Shared utilities
│   ├── middleware/     # Auth, logging, validation, error handling
│   ├── utils/          # JWT, logger, errors
│   └── types/          # TypeScript types
└── index.ts            # Application entry point
```

## 📦 Tech Stack

- **Node.js 18+** - JavaScript runtime
- **TypeScript** - Type-safe development
- **Express.js** - Web framework
- **Prisma ORM** - Database ORM
- **MySQL** - Database
- **JWT** - Authentication
- **Joi** - Validation
- **Winston** - Logging
- **Swagger** - API documentation
- **Helmet** - Security headers
- **bcryptjs** - Password hashing

## 🔐 Authentication Flow

1. **Signup/Login** → Nhận `accessToken` và `refreshToken`
2. **Access Token** được lưu vào database
3. Mỗi request gửi `Authorization: Bearer <accessToken>`
4. Middleware verify token với database
5. Khi token hết hạn → Dùng `refreshToken` để lấy token mới
6. **Logout** → Xóa tokens khỏi database

## 📊 API Endpoints

### Auth Module
- `POST /api/v1/auth/signup` - Đăng ký
- `POST /api/v1/auth/login` - Đăng nhập
- `POST /api/v1/auth/refresh-token` - Làm mới token
- `POST /api/v1/auth/logout` - Đăng xuất
- `GET /api/v1/auth/me` - Lấy thông tin user hiện tại

### User Module
- `GET /api/v1/users` - Lấy danh sách users (với pagination & filters)
- `GET /api/v1/users/:id` - Lấy user theo ID
- `POST /api/v1/users` - Tạo user mới (Admin only)
- `PUT /api/v1/users/:id` - Cập nhật user
- `DELETE /api/v1/users/:id` - Xóa user (Admin only)

### Logs Module (Admin only)
- `GET /api/v1/logs` - Lấy danh sách logs
- `GET /api/v1/logs/stats` - Lấy thống kê logs
- `GET /api/v1/logs/:id` - Lấy log theo ID
- `POST /api/v1/logs/cleanup` - Xóa logs cũ
- `DELETE /api/v1/logs` - Xóa tất cả logs

## 🛠️ Available Scripts

```bash
yarn dev              # Start development server
yarn build            # Build for production
yarn start                # Start production server
yarn db:seed          # Seed sample data
yarn lint             # Run ESLint
yarn lint:fix         # Fix ESLint errors
```

## 🔧 Environment Variables

```env
NODE_ENV=development
PORT=3000
API_VERSION=v1
DATABASE_URL="mysql://user:password@localhost:3306/database"
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d
```

## 📝 Database Schema

### Role
- `id` (Int, auto-increment)
- `name` (ADMIN | USER | ACCOUNT)
- `description`

### User
- `id` (Int, auto-increment)
- `email` (unique)
- `password` (hashed)
- `firstName`, `lastName`, `phone`
- `status` (ACTIVE | INACTIVE | SUSPENDED)
- `roleId` (foreign key)
- `accessToken` (stored in DB)
- `refreshToken` (stored in DB)
- `lastLoginAt`

### ApiLog
- `id` (Int, auto-increment)
- `userId`, `method`, `path`
- `statusCode`, `duration`
- `ip`, `userAgent`
- `request`, `response`, `error`
- `createdAt`

## 🤝 Contributing

1. Đọc [docs/HOW_TO_ADD_MODULE.md](./docs/HOW_TO_ADD_MODULE.md)
2. Đọc [docs/MODULES_GUIDE.md](./docs/MODULES_GUIDE.md)
3. Follow coding conventions
4. Test thoroughly
5. Add Swagger documentation

## 📄 License

MIT License

---

**Made with ❤️ using Node.js + TypeScript + Prisma**
