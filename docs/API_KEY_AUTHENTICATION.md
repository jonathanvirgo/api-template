# API Key Authentication

## Tổng Quan

Module Gold Prices sử dụng xác thực API Key thay vì Bearer token để đơn giản hóa việc tích hợp với các hệ thống bên ngoài.

## Cấu Hình API Keys

### 1. Thêm API Keys vào Environment Variables

Trong file `.env`, thêm danh sách API keys hợp lệ (phân cách bằng dấu phẩy):

```env
API_KEYS=abc123xyz789,def456uvw012,ghi789rst345
```

**Lưu ý:**
- Mỗi API key nên là một chuỗi ngẫu nhiên, dài ít nhất 20 ký tự
- Có thể sử dụng nhiều API keys cho các client khác nhau
- Không nên commit API keys thật vào Git

### 2. Tạo API Key An Toàn

Bạn có thể tạo API key bằng nhiều cách:

**Sử dụng Node.js:**
```javascript
const crypto = require('crypto');
const apiKey = crypto.randomBytes(32).toString('hex');
console.log(apiKey); // Ví dụ: a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
```

**Sử dụng OpenSSL:**
```bash
openssl rand -hex 32
```

**Sử dụng UUID:**
```bash
uuidgen
```

## Sử Dụng API Key

### Cách 1: Sử dụng Header (Khuyến nghị)

```bash
curl -X GET "http://localhost:3000/api/v1/gold-prices/latest" \
  -H "X-API-Key: your-api-key-here"
```

**Ví dụ với JavaScript/Fetch:**
```javascript
fetch('http://localhost:3000/api/v1/gold-prices/latest', {
  method: 'GET',
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
})
.then(response => response.json())
.then(data => console.log(data));
```

**Ví dụ với Axios:**
```javascript
const axios = require('axios');

axios.get('http://localhost:3000/api/v1/gold-prices/latest', {
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
})
.then(response => console.log(response.data))
.catch(error => console.error(error));
```

### Cách 2: Sử dụng Query Parameter

```bash
curl -X GET "http://localhost:3000/api/v1/gold-prices/latest?api_key=your-api-key-here"
```

**Lưu ý:** Sử dụng query parameter kém an toàn hơn vì API key có thể bị lộ trong logs, browser history, etc. Chỉ nên dùng khi không thể sử dụng header.

## Endpoints Yêu Cầu API Key

### 1. Tạo/Cập Nhật Giá Vàng

```bash
POST /api/v1/gold-prices
X-API-Key: your-api-key-here
Content-Type: application/json

[
  {
    "name": "SJC 1L",
    "buy_price": 7500000,
    "sell_price": 7600000,
    "unit": "chỉ"
  },
  {
    "name": "SJC 5c",
    "buy_price": 7480000,
    "sell_price": 7580000
  }
]
```

### 2. Lấy Thông Tin Giá Vàng Theo ID

```bash
GET /api/v1/gold-prices/{id}
X-API-Key: your-api-key-here
```

### 3. Xóa Giá Vàng

```bash
DELETE /api/v1/gold-prices/{id}
X-API-Key: your-api-key-here
```

## Endpoints Không Yêu Cầu API Key

### Lấy Giá Vàng Mới Nhất (Public)

```bash
GET /api/v1/gold-prices/latest
```

Endpoint này không yêu cầu xác thực và có thể được gọi tự do.

## Error Responses

### API Key Thiếu

```json
{
  "success": false,
  "message": "API Key is required. Provide it via X-API-Key header or api_key query parameter",
  "statusCode": 401
}
```

### API Key Không Hợp Lệ

```json
{
  "success": false,
  "message": "Invalid API Key",
  "statusCode": 401
}
```

## Best Practices

### 1. Bảo Mật API Key

- ✅ Lưu API key trong biến môi trường
- ✅ Không commit API key vào Git
- ✅ Sử dụng HTTPS trong production
- ✅ Rotate API keys định kỳ
- ❌ Không hardcode API key trong code
- ❌ Không share API key qua email/chat

### 2. Quản Lý API Keys

**Tạo API key riêng cho mỗi client:**
```env
# Development
API_KEYS=dev-key-abc123,dev-key-xyz789

# Production
API_KEYS=prod-client1-key,prod-client2-key,prod-client3-key
```

**Ghi chú API keys:**
```env
# Client A - Mobile App
# Client B - Web Dashboard
# Client C - Third-party Integration
API_KEYS=key-for-client-a,key-for-client-b,key-for-client-c
```

### 3. Monitoring và Logging

API key authentication tự động được log trong hệ thống. Bạn có thể kiểm tra logs để:
- Theo dõi các request sử dụng API key
- Phát hiện các attempt sử dụng API key không hợp lệ
- Audit trail cho security

## Testing với Swagger UI

1. Truy cập Swagger UI: `http://localhost:3000/api/v1/api-docs`
2. Tìm endpoint Gold Prices
3. Click nút "Authorize" (hoặc biểu tượng khóa)
4. Chọn "apiKeyAuth"
5. Nhập API key của bạn
6. Click "Authorize"
7. Bây giờ bạn có thể test các endpoints

## Migration từ Bearer Token

Nếu bạn đang sử dụng Bearer token và muốn chuyển sang API key:

**Trước đây:**
```javascript
fetch('/api/v1/gold-prices', {
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
})
```

**Bây giờ:**
```javascript
fetch('/api/v1/gold-prices', {
  headers: {
    'X-API-Key': 'your-api-key-here'
  }
})
```

## Troubleshooting

### Lỗi: "API Key is required"

**Nguyên nhân:** Không gửi API key trong request

**Giải pháp:** Thêm header `X-API-Key` hoặc query parameter `api_key`

### Lỗi: "Invalid API Key"

**Nguyên nhân:** API key không có trong danh sách `API_KEYS` trong `.env`

**Giải pháp:** 
1. Kiểm tra API key đã được thêm vào `.env`
2. Restart server sau khi thay đổi `.env`
3. Đảm bảo không có khoảng trắng thừa trong API key

### API key không hoạt động sau khi thêm vào .env

**Giải pháp:**
1. Restart server: `yarn dev`
2. Kiểm tra format trong `.env`: `API_KEYS=key1,key2,key3` (không có khoảng trắng)
3. Kiểm tra file `.env` đã được load: `console.log(process.env.API_KEYS)`

## Ví Dụ Tích Hợp

### Python

```python
import requests

api_key = "your-api-key-here"
url = "http://localhost:3000/api/v1/gold-prices/latest"

headers = {
    "X-API-Key": api_key
}

response = requests.get(url, headers=headers)
print(response.json())
```

### PHP

```php
<?php
$api_key = "your-api-key-here";
$url = "http://localhost:3000/api/v1/gold-prices/latest";

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_HTTPHEADER, array(
    "X-API-Key: " . $api_key
));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
curl_close($ch);

$data = json_decode($response, true);
print_r($data);
?>
```

### Java

```java
import java.net.http.*;
import java.net.URI;

public class GoldPriceClient {
    public static void main(String[] args) throws Exception {
        String apiKey = "your-api-key-here";
        String url = "http://localhost:3000/api/v1/gold-prices/latest";
        
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(url))
            .header("X-API-Key", apiKey)
            .GET()
            .build();
        
        HttpResponse<String> response = client.send(request, 
            HttpResponse.BodyHandlers.ofString());
        
        System.out.println(response.body());
    }
}
```

## Support

Nếu gặp vấn đề với API key authentication, vui lòng:
1. Kiểm tra logs trong `logs/` directory
2. Xem API documentation tại `/api/v1/api-docs`
3. Liên hệ team support
