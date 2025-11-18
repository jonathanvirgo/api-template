# Swagger Docker Fix Documentation

## Vấn đề

Swagger API documentation hoạt động tốt trên môi trường local development nhưng không đọc được API routes khi chạy trong Docker container.

## Nguyên nhân

### 1. TypeScript Compiler xóa comments
- File `tsconfig.json` có cấu hình `"removeComments": true`
- Khi build TypeScript sang JavaScript, tất cả comments (bao gồm JSDoc annotations) bị xóa
- Swagger-jsdoc cần đọc JSDoc comments từ các file để generate API documentation
- Trong Docker production, chỉ có compiled JavaScript files (không có TypeScript source)

### 2. Đường dẫn API files không chính xác
- Swagger config sử dụng đường dẫn tương đối hoặc `__dirname` không hoạt động đúng trong Docker
- Cần sử dụng `process.cwd()` để có đường dẫn tuyệt đối chính xác

## Giải pháp

### 1. Giữ lại JSDoc comments, xóa comments thông thường
**File: `tsconfig.json`**
```json
{
  "compilerOptions": {
    "removeComments": false,  // Giữ tất cả comments khi compile
    ...
  }
}
```

**File: `package.json`**
```json
{
  "scripts": {
    "build": "tsc && tsc-alias && node scripts/minify-with-jsdoc.js"
  },
  "devDependencies": {
    "terser": "^5.36.0"
  }
}
```

**File: `scripts/minify-with-jsdoc.js`**
- Script tự động xử lý tất cả JS files trong `dist/`
- Xóa line comments (`//`) và block comments thông thường (`/* */`)
- Giữ lại JSDoc comments (`/** */`) có chứa `@swagger`, `@openapi`
- Giữ code readable với beautify option

### 2. Sử dụng đường dẫn tuyệt đối với process.cwd()
**File: `src/config/swagger.ts`**
```typescript
apis: [
  // Development: đọc từ source TypeScript files
  path.join(process.cwd(), 'src', 'modules', '**', 'routes', '*.ts'),
  // Production: đọc từ compiled JavaScript files  
  path.join(process.cwd(), 'dist', 'modules', '**', 'routes', '*.js'),
],
```

## Kết quả

✅ Swagger đọc được tất cả 31 API endpoints trong Docker container
✅ API documentation hoạt động đầy đủ trên cả local và Docker
✅ Không cần thay đổi Dockerfile hay cấu trúc project

## Test

### Test trên Docker local
```bash
# Build Docker image
docker build -t api-kamgift-test .

# Run container
docker run -d --name api-kamgift-test -p 3001:3000 --env-file .env api-kamgift-test

# Kiểm tra số lượng API paths
docker exec api-kamgift-test node -e "const spec = require('./dist/config/swagger').swaggerSpec; console.log('Total paths:', Object.keys(spec.paths || {}).length)"

# Truy cập Swagger UI
# Browser: http://localhost:3001/api/v1/api-docs/
```

### Cleanup
```bash
docker stop api-kamgift-test
docker rm api-kamgift-test
```

## Lưu ý

- ✅ Script `minify-with-jsdoc.js` tự động xóa comments thông thường, chỉ giữ JSDoc
- ✅ Kích thước compiled files được optimize (chỉ tăng ~5% so với removeComments: true)
- ✅ Code vẫn readable nhờ beautify option của terser
- Đảm bảo tất cả route files có JSDoc annotations đúng format để Swagger có thể parse
- Script chạy tự động sau mỗi lần build, không cần can thiệp thủ công

## Lợi ích

1. **Swagger hoạt động đầy đủ**: 31 API endpoints được đọc thành công
2. **Code sạch hơn**: Line comments và block comments thông thường bị xóa
3. **Kích thước tối ưu**: Chỉ giữ lại comments cần thiết cho Swagger
4. **Tự động hóa**: Build process xử lý tất cả, không cần config phức tạp
