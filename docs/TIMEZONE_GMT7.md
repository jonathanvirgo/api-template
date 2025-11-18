# Timezone GMT+7 Implementation

## Tổng quan

Toàn bộ hệ thống đã được cập nhật để sử dụng múi giờ **GMT+7 (Việt Nam)** thay vì GMT+0. Điều này đảm bảo tất cả các ngày tháng được lưu và hiển thị đúng với múi giờ của người dùng Việt Nam.

## Thay đổi chính

### 1. Timezone Utility Functions

Đã tạo file `/src/shared/utils/timezone.ts` với các hàm tiện ích:

- `getGMT7Date()`: Lấy thời gian hiện tại theo GMT+7
- `getGMT7Tomorrow()`: Lấy ngày mai theo GMT+7
- `getGMT7Yesterday()`: Lấy ngày hôm qua theo GMT+7
- `getGMT7StartOfDay()`: Lấy đầu ngày (00:00:00) theo GMT+7
- `toGMT7(date)`: Chuyển đổi bất kỳ Date nào sang GMT+7
- `getGMT7DateOnly(date)`: Lấy chuỗi ngày YYYY-MM-DD theo GMT+7
- `createGMT7Date(year, month, day)`: Tạo Date object cho ngày cụ thể theo GMT+7

### 2. Modules đã cập nhật

#### Authentication Module
- `/src/modules/auth/services/authService.ts`
- `/src/shared/middleware/auth.ts`

**Thay đổi**:
- Token expiration time sử dụng GMT+7
- Last login time sử dụng GMT+7
- Last used time sử dụng GMT+7

#### Gold Predictions Module
- `/src/modules/gold_predictions/services/predictionService.ts`
- `/src/modules/gold_predictions/services/goldPriceUpdateService.ts`

**Thay đổi**:
- Prediction date (ngày dự đoán) sử dụng GMT+7
- Gold price update time sử dụng GMT+7
- Prize received time sử dụng GMT+7

#### Middleware
- `/src/shared/middleware/apiLogger.ts`

**Thay đổi**:
- API log cleanup sử dụng GMT+7

## Cách sử dụng

### Trong code

```typescript
import { getGMT7Date, getGMT7Tomorrow, getGMT7DateOnly } from '@/shared/utils/timezone';

// Lấy thời gian hiện tại GMT+7
const now = getGMT7Date();

// Lấy ngày mai GMT+7
const tomorrow = getGMT7Tomorrow();

// Lấy chuỗi ngày
const dateStr = getGMT7DateOnly(); // "2024-10-29"

// Lưu vào database
await prisma.userPrediction.create({
  data: {
    user_id: userId,
    prediction_date: tomorrow,
    prediction: 'up',
  },
});
```

### Thay thế `new Date()`

**Trước**:
```typescript
const now = new Date(); // GMT+0
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
```

**Sau**:
```typescript
const now = getGMT7Date(); // GMT+7
const tomorrow = getGMT7Tomorrow(); // GMT+7
```

## Lợi ích

1. **Chính xác**: Ngày tháng hiển thị đúng với múi giờ Việt Nam
2. **Nhất quán**: Tất cả module sử dụng cùng một timezone
3. **Dễ bảo trì**: Tập trung logic timezone vào một file utility
4. **Tránh lỗi**: Không còn tình trạng chậm/nhanh 7 tiếng

## Migration

Nếu có dữ liệu cũ trong database đang sử dụng GMT+0, cần chạy migration để chuyển đổi:

```sql
-- Ví dụ: Cập nhật prediction_date
UPDATE user_predictions 
SET prediction_date = DATE_ADD(prediction_date, INTERVAL 7 HOUR);

-- Ví dụ: Cập nhật created_at
UPDATE user_predictions 
SET created_at = DATE_ADD(created_at, INTERVAL 7 HOUR);
```

**Lưu ý**: Cần backup database trước khi chạy migration!

## Testing

Khi test, đảm bảo sử dụng timezone GMT+7:

```typescript
import { getGMT7Date } from '@/shared/utils/timezone';

describe('Prediction Service', () => {
  it('should create prediction for tomorrow', async () => {
    const tomorrow = getGMT7Tomorrow();
    
    const result = await PredictionService.createPrediction({
      user_id: BigInt(1),
      prediction: 'up',
    });
    
    expect(result.prediction.prediction_date).toEqual(tomorrow);
  });
});
```

## Troubleshooting

### Vẫn thấy thời gian sai

1. Kiểm tra xem có đang sử dụng `new Date()` trực tiếp không
2. Tìm kiếm trong code: `grep -r "new Date()" src/`
3. Thay thế bằng `getGMT7Date()`

### Database timezone

Đảm bảo MySQL/MariaDB sử dụng đúng timezone:

```sql
-- Kiểm tra timezone
SELECT @@global.time_zone, @@session.time_zone;

-- Set timezone (nếu cần)
SET GLOBAL time_zone = '+07:00';
SET time_zone = '+07:00';
```

### Prisma timezone

Trong connection string, có thể thêm timezone:

```
DATABASE_URL="mysql://user:password@localhost:3306/database?timezone=+07:00"
```

## Best Practices

1. **Luôn sử dụng timezone utilities**: Không dùng `new Date()` trực tiếp
2. **Lưu timestamp**: Lưu cả date và time để có thể audit
3. **Format nhất quán**: Sử dụng ISO 8601 format (YYYY-MM-DD)
4. **Document rõ ràng**: Comment khi làm việc với timezone
5. **Test kỹ**: Test với nhiều timezone khác nhau

## Tài liệu tham khảo

- [JavaScript Date and Time](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)
- [MySQL Timezone](https://dev.mysql.com/doc/refman/8.0/en/time-zone-support.html)
- [Prisma Timezone](https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields#working-with-datetime-fields)
