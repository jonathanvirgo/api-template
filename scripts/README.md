# Scripts

Thư mục này chứa các utility scripts hữu ích cho dự án.

## generate-api-key.js

Script để tạo API keys an toàn cho xác thực API.

### Sử dụng

**Tạo 1 API key:**
```bash
node scripts/generate-api-key.js
```

**Tạo nhiều API keys:**
```bash
node scripts/generate-api-key.js 5
```

### Output

Script sẽ tạo ra:
- Danh sách các API keys được generate
- Format sẵn để copy vào file `.env`
- Hướng dẫn sử dụng

### Ví dụ

```bash
$ node scripts/generate-api-key.js 3

🔑 Generating API Keys...

══════════════════════════════════════════════════════════════════════

API Key 1:
  a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a1b2c3d4

API Key 2:
  e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a1b2c3d4e5f6g7h8

API Key 3:
  i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a1b2c3d4e5f6g7h8i9j0k1l2

══════════════════════════════════════════════════════════════════════

📋 Copy to .env file:

API_KEYS=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a1b2c3d4,e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a1b2c3d4e5f6g7h8,i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a1b2c3d4e5f6g7h8i9j0k1l2

══════════════════════════════════════════════════════════════════════

⚠️  Important:
  - Keep these keys secure
  - Do not commit them to Git
  - Restart your server after updating .env
  - Each key should be used by a different client/service
```

## minify-with-jsdoc.js

Script tối ưu hóa compiled JavaScript files bằng cách xóa comments không cần thiết nhưng giữ lại JSDoc annotations cho Swagger documentation.

### Mục đích

- Xóa line comments (`//`) và block comments thông thường (`/* */`)
- Giữ lại JSDoc comments (`/** */`) chứa `@swagger`, `@openapi` annotations
- Giữ code readable với beautify formatting
- Tự động chạy sau khi TypeScript compilation

### Sử dụng

Script này chạy tự động trong build process:

```bash
yarn build  # Chạy: tsc && tsc-alias && node scripts/minify-with-jsdoc.js
```

### Cách hoạt động

1. Quét tất cả `.js` files trong thư mục `dist/`
2. Sử dụng Terser để xử lý từng file với custom comment filtering
3. Chỉ giữ lại JSDoc comments cần thiết cho Swagger
4. Ghi đè files với phiên bản đã tối ưu

### Lợi ích

- ✅ Swagger documentation hoạt động trong Docker containers
- ✅ Giảm kích thước file (~5% overhead so với xóa tất cả comments)
- ✅ Production code sạch hơn
- ✅ Hoàn toàn tự động trong build pipeline

### Output mẫu

```bash
🔍 Finding JavaScript files...
📦 Found 52 JavaScript files
✅ Processed 52 files successfully
🎉 Minification complete! JSDoc comments preserved.
```

## Thêm Scripts Mới

Khi thêm script mới:
1. Đặt file trong thư mục `scripts/`
2. Thêm shebang `#!/usr/bin/env node` ở đầu file
3. Make file executable: `chmod +x scripts/your-script.js`
4. Cập nhật README này với hướng dẫn sử dụng

