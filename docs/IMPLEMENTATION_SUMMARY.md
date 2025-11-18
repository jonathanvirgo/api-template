# Tóm tắt Triển khai

## Tổng quan

Đã triển khai thành công 2 tính năng chính:

1. ✅ **Timezone GMT+7**: Cập nhật toàn bộ hệ thống sử dụng múi giờ GMT+7 (Việt Nam)
2. ✅ **API Nhập Giá Vàng**: API để nhập giá vàng và tự động cập nhật kết quả dự đoán, trao thưởng

## Chi tiết triển khai

### 1. Timezone GMT+7

#### Files mới tạo
- `/src/shared/utils/timezone.ts` - Utility functions cho timezone GMT+7

#### Files đã cập nhật
- `/src/modules/auth/services/authService.ts`
- `/src/shared/middleware/auth.ts`
- `/src/shared/middleware/apiLogger.ts`
- `/src/modules/gold_predictions/services/predictionService.ts`

#### Các hàm utility
```typescript
getGMT7Date()           // Lấy thời gian hiện tại GMT+7
getGMT7Tomorrow()       // Lấy ngày mai GMT+7
getGMT7Yesterday()      // Lấy ngày hôm qua GMT+7
getGMT7StartOfDay()     // Lấy đầu ngày GMT+7
toGMT7(date)           // Chuyển đổi Date sang GMT+7
getGMT7DateOnly(date)  // Lấy chuỗi ngày YYYY-MM-DD
createGMT7Date()       // Tạo Date cho ngày cụ thể
```

### 2. API Nhập Giá Vàng

#### Files mới tạo
- `/src/modules/gold_predictions/services/goldPriceUpdateService.ts` - Service xử lý logic
- `/docs/GOLD_PRICE_UPDATE_API.md` - Tài liệu API
- `/docs/TIMEZONE_GMT7.md` - Tài liệu timezone
- `/prisma/seed-prediction-levels.ts` - Seed data cho levels và prizes

#### Files đã cập nhật
- `/src/modules/gold_predictions/controllers/predictionController.ts` - Thêm 3 controllers mới
- `/src/modules/gold_predictions/routes/goldPredictionRoutes.ts` - Thêm 3 routes mới
- `/src/modules/gold_predictions/validators/goldPredictionValidators.ts` - Thêm 2 validators mới
- `/package.json` - Thêm script `db:seed-levels`

#### API Endpoints mới

1. **POST** `/api/v1/gold/predictions/update-price`
   - Nhập giá vàng ngày hôm nay
   - Tự động cập nhật kết quả dự đoán
   - Tự động trao thưởng cho users đạt mốc

2. **GET** `/api/v1/gold/predictions/price/:date`
   - Lấy giá vàng theo ngày

3. **GET** `/api/v1/gold/predictions/price-history`
   - Lấy lịch sử giá vàng

## Quy tắc game

1. User dự đoán giá vàng ngày mai tăng (`up`) hay giảm (`down`)
2. Hệ thống so sánh giá bán (`cell`) hôm nay với hôm qua
3. Nếu dự đoán đúng: tăng streak, nếu sai: reset streak về 0
4. Đạt mốc 3, 6, 9 ngày liên tiếp → nhận thưởng tương ứng
5. Thưởng được random dựa trên `win_rate` của prize

## Cấu trúc Database

### Bảng liên quan
- `prices_gold` - Giá vàng hàng ngày
- `user_predictions` - Dự đoán của users
- `user_prediction_progress` - Tiến trình (streak, level)
- `prediction_levels` - Các mốc (3, 6, 9 ngày)
- `prizes` - Danh sách phần quà
- `user_prizes` - Phần quà user đã nhận

### Levels mặc định
1. **Tân thủ bảo tín** - 3 ngày liên tiếp 🥉
2. **Đại hiệp bảo tín** - 6 ngày liên tiếp 🥈
3. **Linh hồn của vàng** - 9 ngày liên tiếp 🥇

## Hướng dẫn sử dụng

### 1. Seed dữ liệu mẫu

```bash
# Chạy seed để tạo levels và prizes
yarn db:seed-levels
```

### 2. Nhập giá vàng

```bash
curl -X POST http://localhost:3000/api/v1/gold/predictions/update-price \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '{
    "date": "2024-10-29",
    "buy": 8500000,
    "cell": 8600000,
    "status": 1,
    "change": "+100000"
  }'
```

### 3. Kiểm tra kết quả

```bash
# Lấy giá vàng theo ngày
curl -X GET http://localhost:3000/api/v1/gold/predictions/price/2024-10-29 \
  -H "X-API-Key: your-api-key"

# Lấy lịch sử
curl -X GET http://localhost:3000/api/v1/gold/predictions/price-history?limit=30 \
  -H "X-API-Key: your-api-key"
```

## Logic xử lý

### Khi nhập giá vàng

1. **Lưu giá vàng** vào `prices_gold`
2. **Xác định kết quả**: So sánh giá bán với ngày hôm trước
   - `cell` > `cell_yesterday` → `up`
   - `cell` < `cell_yesterday` → `down`
3. **Cập nhật dự đoán**: Tìm tất cả dự đoán của ngày đó
4. **Với mỗi user**:
   - Cập nhật `is_correct` trong `user_predictions`
   - Nếu đúng: tăng `current_streak`, cập nhật `best_streak`
   - Nếu sai: reset `current_streak` = 0
   - Kiểm tra đạt mốc 3, 6, 9 ngày không
   - Nếu đạt mốc:
     - Cập nhật `current_level_id`
     - Random prize dựa trên `win_rate`
     - Tạo record trong `user_prizes`
     - Giảm `remaining_quantity` của prize

### Win Rate

- **100%**: User chắc chắn nhận được (ví dụ: huy hiệu)
- **80%**: 80% cơ hội nhận được
- **60%**: 60% cơ hội nhận được
- **40%**: 40% cơ hội nhận được
- **20%**: 20% cơ hội nhận được (quà hiếm)

## Testing

### Test timezone

```typescript
import { getGMT7Date, getGMT7Tomorrow } from '@/shared/utils/timezone';

const now = getGMT7Date();
const tomorrow = getGMT7Tomorrow();

console.log('Now (GMT+7):', now);
console.log('Tomorrow (GMT+7):', tomorrow);
```

### Test API

Sử dụng Postman collection hoặc curl commands trong docs.

## Troubleshooting

### Không xác định được kết quả
- **Nguyên nhân**: Chưa có giá vàng ngày hôm trước
- **Giải pháp**: Nhập giá vàng ngày hôm trước trước

### User không nhận được thưởng
- Kiểm tra `prizes` table: có prize active không?
- Kiểm tra `remaining_quantity` > 0
- Kiểm tra `win_rate`: có thể user không may mắn

### Thời gian sai 7 tiếng
- Đảm bảo sử dụng `getGMT7Date()` thay vì `new Date()`
- Kiểm tra lại code có chỗ nào còn dùng `new Date()` không

## Tài liệu tham khảo

- [API Documentation](./GOLD_PRICE_UPDATE_API.md)
- [Timezone Documentation](./TIMEZONE_GMT7.md)
- [Swagger UI](http://localhost:3000/api-docs) - Khi server chạy

## Checklist

- [x] Tạo timezone utility functions
- [x] Cập nhật auth service sử dụng GMT+7
- [x] Cập nhật prediction service sử dụng GMT+7
- [x] Tạo gold price update service
- [x] Tạo controllers cho API mới
- [x] Tạo validators cho API mới
- [x] Cập nhật routes
- [x] Tạo seed script cho levels và prizes
- [x] Viết tài liệu API
- [x] Viết tài liệu timezone
- [x] Cập nhật package.json

## Lưu ý quan trọng

1. **API Key**: Các endpoint mới yêu cầu API Key authentication
2. **Timezone**: Tất cả ngày tháng đều theo GMT+7
3. **Định dạng ngày**: Luôn sử dụng YYYY-MM-DD
4. **Thứ tự nhập**: Nên nhập giá vàng theo thứ tự từ cũ đến mới
5. **Backup**: Nên backup database trước khi chạy seed hoặc migration

## Next Steps

1. Test kỹ các API mới
2. Chạy seed để tạo levels và prizes
3. Nhập giá vàng thử nghiệm
4. Kiểm tra logic trao thưởng
5. Monitor logs để đảm bảo timezone đúng
6. Cập nhật frontend để hiển thị thông tin mới
