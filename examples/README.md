# Examples

Thư mục này chứa các ví dụ sử dụng API.

## Gold Prices API Examples

### 📄 gold-prices-api-examples.md

Tài liệu chi tiết với các ví dụ sử dụng Gold Prices API:

- Lấy giá vàng mới nhất (public endpoint)
- Tạo/cập nhật giá vàng (yêu cầu API key)
- Lấy giá vàng theo ID (yêu cầu API key)
- Xóa giá vàng (yêu cầu API key)
- Error handling
- Complete Node.js client example
- Environment variables setup

**Xem:** [gold-prices-api-examples.md](./gold-prices-api-examples.md)

### 🧪 test-api-key.sh

Script bash để test Gold Prices API với API Key authentication.

**Sử dụng:**

```bash
# Test với API key mặc định
./examples/test-api-key.sh

# Test với API key cụ thể
./examples/test-api-key.sh "your-api-key-here"
```

**Tests bao gồm:**

1. ✅ Get latest prices (public - không cần API key)
2. ✅ Create prices WITHOUT API key (should fail)
3. ✅ Create prices WITH invalid API key (should fail)
4. ✅ Create prices WITH valid API key (should succeed)
5. ✅ Get price by ID (with API key)
6. ✅ Get price by ID (without API key - should fail)
7. ✅ Create prices via query parameter
8. ✅ Delete price (with API key)

**Requirements:**
- curl
- jq (for JSON formatting)
- Running API server

**Installation (if needed):**

```bash
# macOS
brew install jq

# Ubuntu/Debian
sudo apt-get install jq

# CentOS/RHEL
sudo yum install jq
```

**Example Output:**

```
═══════════════════════════════════════════════════════════════
Gold Prices API - API Key Authentication Test
═══════════════════════════════════════════════════════════════

Test 1: Get Latest Prices (Public - No API Key)
GET /gold-prices/latest

Response:
{
  "success": true,
  "message": "Latest gold prices retrieved successfully",
  "data": [...]
}

...
```

## Quick Start

### 1. Generate API Keys

```bash
node scripts/generate-api-key.js 3
```

### 2. Add to .env

```env
API_KEYS=key1,key2,key3
```

### 3. Restart Server

```bash
yarn dev
```

### 4. Test API

**Option A: Using test script**
```bash
./examples/test-api-key.sh "your-api-key"
```

**Option B: Using cURL**
```bash
# Get latest prices (public)
curl http://localhost:3000/api/v1/gold-prices/latest

# Create prices (with API key)
curl -X POST http://localhost:3000/api/v1/gold-prices \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-api-key" \
  -d '[{"name":"SJC 1L","buy_price":7500000,"sell_price":7600000}]'
```

**Option C: Using Swagger UI**
1. Go to: http://localhost:3000/api/v1/api-docs
2. Click "Authorize"
3. Select "apiKeyAuth"
4. Enter your API key
5. Test endpoints

## Documentation

- **[API_KEY_AUTHENTICATION.md](../docs/API_KEY_AUTHENTICATION.md)** - Complete API Key authentication guide
- **[CHANGELOG_API_KEY.md](../CHANGELOG_API_KEY.md)** - Detailed changelog of API Key implementation
- **[HOW_TO_ADD_MODULE.md](../docs/HOW_TO_ADD_MODULE.md)** - How to add new modules with Swagger docs

## Common Tasks

### Generate New API Keys

```bash
node scripts/generate-api-key.js 5
```

### Test All Endpoints

```bash
./examples/test-api-key.sh "your-api-key"
```

### View API Documentation

```bash
yarn dev
# Then visit: http://localhost:3000/api/v1/api-docs
```

### Check API Logs

```bash
tail -f logs/app.log
```

## Troubleshooting

### "API Key is required" error

**Solution:** Add API key to request header or query parameter

```bash
# Header (recommended)
curl -H "X-API-Key: your-key" http://localhost:3000/api/v1/gold-prices/1

# Query parameter
curl http://localhost:3000/api/v1/gold-prices/1?api_key=your-key
```

### "Invalid API Key" error

**Solution:** Check that API key is in .env and server is restarted

```bash
# Check .env
cat .env | grep API_KEYS

# Restart server
yarn dev
```

### Test script fails with "command not found: jq"

**Solution:** Install jq

```bash
# macOS
brew install jq

# Ubuntu/Debian
sudo apt-get install jq
```

## Integration Examples

### JavaScript/Node.js

```javascript
const axios = require('axios');

const client = axios.create({
  baseURL: 'http://localhost:3000/api/v1',
  headers: {
    'X-API-Key': 'your-api-key'
  }
});

// Get latest prices
client.get('/gold-prices/latest')
  .then(res => console.log(res.data))
  .catch(err => console.error(err));
```

### Python

```python
import requests

headers = {'X-API-Key': 'your-api-key'}
response = requests.get(
  'http://localhost:3000/api/v1/gold-prices/latest',
  headers=headers
)
print(response.json())
```

### cURL

```bash
curl -H "X-API-Key: your-api-key" \
  http://localhost:3000/api/v1/gold-prices/latest
```

## Support

For more information:
1. See [API_KEY_AUTHENTICATION.md](../docs/API_KEY_AUTHENTICATION.md)
2. See [gold-prices-api-examples.md](./gold-prices-api-examples.md)
3. Check API docs: http://localhost:3000/api/v1/api-docs
4. Check logs: `logs/app.log`
