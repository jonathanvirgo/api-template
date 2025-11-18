# Gold Prices API - Examples

Các ví dụ sử dụng Gold Prices API với API Key authentication.

## Setup

Trước khi bắt đầu, đảm bảo bạn đã:
1. Tạo API key: `node scripts/generate-api-key.js`
2. Thêm API key vào file `.env`
3. Restart server

## 1. Lấy Giá Vàng Mới Nhất (Public - Không cần API Key)

### cURL

```bash
curl -X GET "http://localhost:3000/api/v1/gold-prices/latest"
```

### JavaScript (Fetch)

```javascript
fetch('http://localhost:3000/api/v1/gold-prices/latest')
  .then(response => response.json())
  .then(data => {
    console.log('Latest gold prices:', data);
  })
  .catch(error => console.error('Error:', error));
```

### Response

```json
{
  "success": true,
  "message": "Latest gold prices retrieved successfully",
  "data": [
    {
      "id": "1",
      "gold_type_id": 1,
      "date": "2025-10-27",
      "buy_price": 7500000,
      "sell_price": 7600000,
      "created_at": "2025-10-27T10:00:00.000Z",
      "updated_at": "2025-10-27T10:00:00.000Z",
      "gold_types": {
        "id": 1,
        "name": "SJC 1L",
        "unit": "chỉ"
      }
    }
  ]
}
```

## 2. Tạo/Cập Nhật Giá Vàng (Yêu cầu API Key)

### cURL với Header

```bash
curl -X POST "http://localhost:3000/api/v1/gold-prices" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key-here" \
  -d '[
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
  ]'
```

### cURL với Query Parameter

```bash
curl -X POST "http://localhost:3000/api/v1/gold-prices?api_key=your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "name": "SJC 1L",
      "buy_price": 7500000,
      "sell_price": 7600000
    }
  ]'
```

### JavaScript (Fetch)

```javascript
const apiKey = 'your-api-key-here';

const goldPrices = [
  {
    name: 'SJC 1L',
    buy_price: 7500000,
    sell_price: 7600000,
    unit: 'chỉ'
  },
  {
    name: 'SJC 5c',
    buy_price: 7480000,
    sell_price: 7580000
  }
];

fetch('http://localhost:3000/api/v1/gold-prices', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': apiKey
  },
  body: JSON.stringify(goldPrices)
})
  .then(response => response.json())
  .then(data => {
    console.log('Gold prices updated:', data);
  })
  .catch(error => console.error('Error:', error));
```

### Axios

```javascript
const axios = require('axios');

const apiKey = 'your-api-key-here';

const goldPrices = [
  {
    name: 'SJC 1L',
    buy_price: 7500000,
    sell_price: 7600000,
    unit: 'chỉ'
  }
];

axios.post('http://localhost:3000/api/v1/gold-prices', goldPrices, {
  headers: {
    'X-API-Key': apiKey
  }
})
  .then(response => {
    console.log('Success:', response.data);
  })
  .catch(error => {
    console.error('Error:', error.response?.data || error.message);
  });
```

### Response

```json
{
  "success": true,
  "message": "Gold prices created or updated successfully",
  "data": [
    {
      "id": "1",
      "gold_type_id": 1,
      "date": "2025-10-27",
      "buy_price": 7500000,
      "sell_price": 7600000
    }
  ]
}
```

## 3. Lấy Giá Vàng Theo ID (Yêu cầu API Key)

### cURL

```bash
curl -X GET "http://localhost:3000/api/v1/gold-prices/1" \
  -H "X-API-Key: your-api-key-here"
```

### JavaScript (Fetch)

```javascript
const apiKey = 'your-api-key-here';
const priceId = 1;

fetch(`http://localhost:3000/api/v1/gold-prices/${priceId}`, {
  headers: {
    'X-API-Key': apiKey
  }
})
  .then(response => response.json())
  .then(data => {
    console.log('Gold price:', data);
  })
  .catch(error => console.error('Error:', error));
```

## 4. Xóa Giá Vàng (Yêu cầu API Key)

### cURL

```bash
curl -X DELETE "http://localhost:3000/api/v1/gold-prices/1" \
  -H "X-API-Key: your-api-key-here"
```

### JavaScript (Fetch)

```javascript
const apiKey = 'your-api-key-here';
const priceId = 1;

fetch(`http://localhost:3000/api/v1/gold-prices/${priceId}`, {
  method: 'DELETE',
  headers: {
    'X-API-Key': apiKey
  }
})
  .then(response => response.json())
  .then(data => {
    console.log('Deleted:', data);
  })
  .catch(error => console.error('Error:', error));
```

## 5. Error Handling

### API Key Thiếu

```javascript
// Request without API key
fetch('http://localhost:3000/api/v1/gold-prices', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify([...])
})
  .then(response => response.json())
  .then(data => {
    console.log(data);
    // {
    //   "success": false,
    //   "message": "API Key is required. Provide it via X-API-Key header or api_key query parameter",
    //   "statusCode": 401
    // }
  });
```

### API Key Không Hợp Lệ

```javascript
// Request with invalid API key
fetch('http://localhost:3000/api/v1/gold-prices', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': 'invalid-key'
  },
  body: JSON.stringify([...])
})
  .then(response => response.json())
  .then(data => {
    console.log(data);
    // {
    //   "success": false,
    //   "message": "Invalid API Key",
    //   "statusCode": 401
    // }
  });
```

## 6. Complete Example - Node.js Script

```javascript
// gold-price-updater.js
const axios = require('axios');

const API_BASE_URL = 'http://localhost:3000/api/v1';
const API_KEY = process.env.GOLD_API_KEY || 'your-api-key-here';

class GoldPriceClient {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = API_BASE_URL;
  }

  async getLatestPrices() {
    try {
      const response = await axios.get(`${this.baseURL}/gold-prices/latest`);
      return response.data;
    } catch (error) {
      console.error('Error fetching latest prices:', error.response?.data || error.message);
      throw error;
    }
  }

  async updatePrices(prices) {
    try {
      const response = await axios.post(
        `${this.baseURL}/gold-prices`,
        prices,
        {
          headers: {
            'X-API-Key': this.apiKey
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error updating prices:', error.response?.data || error.message);
      throw error;
    }
  }

  async getPriceById(id) {
    try {
      const response = await axios.get(
        `${this.baseURL}/gold-prices/${id}`,
        {
          headers: {
            'X-API-Key': this.apiKey
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching price:', error.response?.data || error.message);
      throw error;
    }
  }

  async deletePrice(id) {
    try {
      const response = await axios.delete(
        `${this.baseURL}/gold-prices/${id}`,
        {
          headers: {
            'X-API-Key': this.apiKey
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error deleting price:', error.response?.data || error.message);
      throw error;
    }
  }
}

// Usage
async function main() {
  const client = new GoldPriceClient(API_KEY);

  // Get latest prices
  console.log('Fetching latest prices...');
  const latest = await client.getLatestPrices();
  console.log('Latest prices:', latest);

  // Update prices
  console.log('\nUpdating prices...');
  const newPrices = [
    {
      name: 'SJC 1L',
      buy_price: 7500000,
      sell_price: 7600000,
      unit: 'chỉ'
    },
    {
      name: 'SJC 5c',
      buy_price: 7480000,
      sell_price: 7580000
    }
  ];
  const updated = await client.updatePrices(newPrices);
  console.log('Updated:', updated);
}

main().catch(console.error);
```

## 7. Environment Variables

Tạo file `.env.local` để lưu API key:

```env
GOLD_API_KEY=your-api-key-here
```

Sử dụng trong code:

```javascript
require('dotenv').config({ path: '.env.local' });

const apiKey = process.env.GOLD_API_KEY;
```

## Notes

- Endpoint `/gold-prices/latest` là public, không cần API key
- Các endpoint khác (POST, GET by ID, DELETE) yêu cầu API key
- API key có thể được gửi qua header `X-API-Key` hoặc query parameter `api_key`
- Khuyến nghị sử dụng header để bảo mật tốt hơn

