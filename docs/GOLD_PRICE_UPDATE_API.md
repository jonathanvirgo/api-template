# API Nhập Giá Vàng và Cập Nhật Dự Đoán

## Tổng quan

API này cho phép admin nhập giá vàng hàng ngày và tự động cập nhật kết quả dự đoán của users, đồng thời trao thưởng cho những user đạt được các mốc liên tiếp.

## Timezone

**Quan trọng**: Toàn bộ hệ thống đã được cập nhật để sử dụng múi giờ GMT+7 (Việt Nam). Tất cả các ngày tháng được lưu và xử lý theo múi giờ này.

## Quy tắc game

1. **Dự đoán**: User dự đoán giá vàng ngày mai sẽ tăng (`up`) hay giảm (`down`)
2. **Kết quả**: Hệ thống so sánh giá bán (`cell`) của ngày hôm nay với ngày hôm qua để xác định kết quả
3. **Streak**: Số ngày dự đoán đúng liên tiếp
4. **Mốc thưởng**: User đạt mốc 3, 6, 9 ngày liên tiếp sẽ nhận được phần quà tương ứng
5. **Reset**: Nếu dự đoán sai, streak sẽ reset về 0

## API Endpoints

### 1. Nhập giá vàng và cập nhật kết quả

**POST** `/api/v1/gold/predictions/update-price`

**Authentication**: API Key (Header: `X-API-Key`)

**Request Body**:
```json
{
  "date": "2024-10-29",
  "buy": 8500000,
  "cell": 8600000,
  "status": 1,
  "change": "+100000"
}
```

**Parameters**:
- `date` (required): Ngày giá vàng, định dạng YYYY-MM-DD
- `buy` (required): Giá mua vàng (VND)
- `cell` (required): Giá bán vàng (VND)
- `status` (required): Trạng thái (1=active, 0=inactive)
- `change` (optional): Mô tả thay đổi giá

**Response**:
```json
{
  "success": true,
  "message": "Cập nhật giá vàng và kết quả dự đoán thành công",
  "data": {
    "gold_price": {
      "id": 123,
      "date": "2024-10-29",
      "buy": 8500000,
      "cell": 8600000,
      "status": 1,
      "change": "+100000"
    },
    "updated_predictions": 150,
    "awarded_users": [
      {
        "user_id": "12345",
        "level_name": "Đại hiệp bảo tín",
        "prize_name": "Voucher 100K"
      }
    ]
  }
}
```

**Logic xử lý**:
1. Lưu hoặc cập nhật giá vàng vào bảng `prices_gold`
2. So sánh với giá ngày hôm trước để xác định `actual_result` (up/down)
3. Cập nhật kết quả cho tất cả dự đoán của ngày đó trong bảng `user_predictions`
4. Với mỗi user:
   - Nếu dự đoán đúng: tăng `current_streak`, cập nhật `best_streak`
   - Nếu dự đoán sai: reset `current_streak` về 0
   - Kiểm tra xem có đạt mốc 3, 6, 9 ngày không
   - Nếu đạt mốc: cập nhật `current_level_id`, trao thưởng vào bảng `user_prizes`

### 2. Lấy giá vàng theo ngày

**GET** `/api/v1/gold/predictions/price/:date`

**Authentication**: API Key

**Parameters**:
- `date` (path): Ngày cần lấy giá, định dạng YYYY-MM-DD

**Example**: `/api/v1/gold/predictions/price/2024-10-29`

**Response**:
```json
{
  "success": true,
  "message": "Lấy giá vàng thành công",
  "data": {
    "id": 123,
    "date": "2024-10-29",
    "buy": 8500000,
    "cell": 8600000,
    "status": 1,
    "change": "+100000"
  }
}
```

### 3. Lấy lịch sử giá vàng

**GET** `/api/v1/gold/predictions/price-history`

**Authentication**: API Key

**Query Parameters**:
- `limit` (optional): Số ngày lấy lịch sử (mặc định: 30, tối đa: 365)

**Example**: `/api/v1/gold/predictions/price-history?limit=30`

**Response**:
```json
{
  "success": true,
  "message": "Lấy lịch sử giá vàng thành công",
  "data": [
    {
      "id": 123,
      "date": "2024-10-29",
      "buy": 8500000,
      "cell": 8600000,
      "status": 1,
      "change": "+100000"
    },
    {
      "id": 122,
      "date": "2024-10-28",
      "buy": 8400000,
      "cell": 8500000,
      "status": 1,
      "change": "-50000"
    }
  ]
}
```

## Database Schema

### Bảng liên quan

1. **prices_gold**: Lưu giá vàng hàng ngày
2. **user_predictions**: Lưu dự đoán của users
3. **user_prediction_progress**: Lưu tiến trình của user (streak, level, stats)
4. **prediction_levels**: Định nghĩa các mốc (3, 6, 9 ngày)
5. **prizes**: Danh sách phần quà
6. **user_prizes**: Phần quà user đã nhận

## Ví dụ sử dụng

### Curl

```bash
# Nhập giá vàng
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

# Lấy giá vàng theo ngày
curl -X GET http://localhost:3000/api/v1/gold/predictions/price/2024-10-29 \
  -H "X-API-Key: your-api-key"

# Lấy lịch sử giá vàng
curl -X GET http://localhost:3000/api/v1/gold/predictions/price-history?limit=30 \
  -H "X-API-Key: your-api-key"
```

### JavaScript/TypeScript

```typescript
const API_KEY = 'your-api-key';
const BASE_URL = 'http://localhost:3000/api/v1/gold/predictions';

// Nhập giá vàng
async function updateGoldPrice(data) {
  const response = await fetch(`${BASE_URL}/update-price`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY,
    },
    body: JSON.stringify(data),
  });
  return response.json();
}

// Sử dụng
const result = await updateGoldPrice({
  date: '2024-10-29',
  buy: 8500000,
  cell: 8600000,
  status: 1,
  change: '+100000',
});

console.log(`Đã cập nhật ${result.data.updated_predictions} dự đoán`);
console.log(`Số user được trao thưởng: ${result.data.awarded_users.length}`);
```

## Lưu ý

1. **API Key**: Cần có API Key hợp lệ để sử dụng các endpoint này
2. **Timezone**: Tất cả ngày tháng đều theo múi giờ GMT+7
3. **Định dạng ngày**: Luôn sử dụng định dạng YYYY-MM-DD
4. **Thứ tự nhập**: Nên nhập giá vàng theo thứ tự từ ngày cũ đến ngày mới
5. **Kết quả**: Kết quả dự đoán chỉ được xác định khi có giá vàng của ngày hôm trước
6. **Trao thưởng**: Hệ thống tự động trao thưởng dựa trên `win_rate` của prize

## Troubleshooting

### Không xác định được kết quả

- **Nguyên nhân**: Chưa có giá vàng của ngày hôm trước
- **Giải pháp**: Nhập giá vàng của ngày hôm trước trước

### User không nhận được thưởng dù đạt mốc

- **Nguyên nhân 1**: Không có prize nào active cho level đó
- **Nguyên nhân 2**: Prize đã hết (`remaining_quantity = 0`)
- **Nguyên nhân 3**: User không may mắn (dựa vào `win_rate`)
- **Giải pháp**: Kiểm tra bảng `prizes` và `prediction_levels`

### Validation error

- **Nguyên nhân**: Dữ liệu không đúng định dạng
- **Giải pháp**: Kiểm tra lại định dạng ngày (YYYY-MM-DD) và các trường bắt buộc
