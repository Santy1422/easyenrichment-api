# Easy Enrichment API

Enrich raw bank transaction descriptions into structured merchant data using AI.

**Base URL:** `https://api.easyenrichment.com`

**Website:** [easyenrichment.com](https://easyenrichment.com)

---

## Quick Start

```bash
curl -X POST https://api.easyenrichment.com/enrich \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"description": "AMZN MKTP US*2K4X9Y1Z0"}'
```

Sign up at [easyenrichment.com](https://easyenrichment.com) to get your API key. New accounts include **20 free API calls**.

---

## Authentication

All requests require an API key in the `Authorization` header:

```
Authorization: Bearer enrich_xxxxxxxxxxxx
```

> **Keep your API key secret.** Never expose it in client-side code or public repositories.

---

## Endpoints

### Enrich Transaction

Enrich a single transaction description.

```
POST /enrich
```

**Request Body**

| Parameter     | Type   | Required | Description                    |
|---------------|--------|----------|--------------------------------|
| `description` | string | Yes      | The raw transaction description |

**Example**

```javascript
const response = await fetch('https://api.easyenrichment.com/enrich', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    description: 'UBER *TRIP HELP.UBER.COM'
  })
});

const data = await response.json();
```

**Response**

```json
{
  "success": true,
  "data": {
    "original_description": "UBER *TRIP HELP.UBER.COM",
    "merchant_name": "Uber",
    "category": "Transportation",
    "categories": ["Rideshare", "Transportation", "Travel"],
    "subcategory": "Rideshare Services",
    "business_type": "Transportation Network",
    "mcc_code": "4121",
    "is_chain": true,
    "is_subscription": false,
    "is_online_only": false,
    "domain": "uber.com",
    "logo_url": "https://img.logo.dev/uber.com?token=pk_xxx&size=128",
    "brand_id": "uber_global",
    "country": "US",
    "contact_phone": "+1-800-593-7069",
    "contact_email": "support@uber.com",
    "support_url": "https://help.uber.com",
    "co2_category": "medium",
    "confidence": 0.97,
    "description": "Uber rideshare trip"
  },
  "billing": {
    "cost_cents": 1,
    "balance_cents": 19
  }
}
```

---

### Batch Enrichment

Enrich multiple transactions in a single request (up to 100).

```
POST /enrich/batch
```

**Request Body**

| Parameter      | Type     | Required | Description                              |
|----------------|----------|----------|------------------------------------------|
| `transactions` | string[] | Yes      | Array of transaction descriptions (max 100) |

**Example**

```javascript
const response = await fetch('https://api.easyenrichment.com/enrich/batch', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    transactions: [
      'NETFLIX.COM',
      'SPOTIFY SUBSCRIPTION',
      'AMZN MKTP US*2K4X9Y1Z0'
    ]
  })
});
```

---

## Response Fields

| Field             | Type     | Description                                    |
|-------------------|----------|------------------------------------------------|
| `merchant_name`   | string   | Clean, readable merchant name                  |
| `category`        | string   | Primary spending category                      |
| `categories`      | string[] | Array of applicable categories                 |
| `subcategory`     | string   | More specific category classification          |
| `business_type`   | string   | Type of business (e.g., "E-commerce Platform") |
| `mcc_code`        | string   | Standard Merchant Category Code                |
| `is_chain`        | boolean  | Whether merchant is part of a chain            |
| `is_subscription` | boolean  | Whether this is a recurring payment            |
| `is_online_only`  | boolean  | Whether merchant operates online only          |
| `domain`          | string   | Merchant website domain                        |
| `logo_url`        | string   | URL to merchant logo                           |
| `brand_id`        | string   | Unique brand identifier                        |
| `country`         | string   | Country code (ISO 3166-1 alpha-2)              |
| `contact_phone`   | string   | Customer support phone number                  |
| `contact_email`   | string   | Customer support email                         |
| `support_url`     | string   | URL to support page                            |
| `co2_category`    | string   | Carbon footprint category (low/medium/high)    |
| `confidence`      | number   | Confidence score (0-1)                         |
| `description`     | string   | Human-readable transaction description         |

---

## Pricing

Simple per-request pricing with volume discounts:

| Purchase | Credits | Cost per call |
|----------|---------|---------------|
| $10      | 500     | 2.0¢          |
| $25      | 1,666   | 1.5¢          |
| $50      | 4,166   | 1.2¢          |
| $100     | 10,000  | 1.0¢          |

New accounts start with **20 free API calls**. No credit card required.

---

## Error Handling

The API uses standard HTTP response codes:

| Code  | Description                            |
|-------|----------------------------------------|
| `200` | Success                                |
| `400` | Bad Request - Invalid parameters       |
| `401` | Unauthorized - Invalid or missing key  |
| `402` | Payment Required - Insufficient balance|
| `429` | Too Many Requests - Rate limit exceeded|
| `500` | Server Error                           |

**Error response format:**

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_BALANCE",
    "message": "Insufficient balance. Please add funds to continue."
  }
}
```

---

## Rate Limits

| Limit              | Value   |
|--------------------|---------|
| Requests per minute | 100    |
| Requests per day    | 10,000 |

Need higher limits? [Contact us](https://easyenrichment.com/contact) for enterprise plans.

---

## Code Examples

### Python

```python
import requests

API_KEY = "YOUR_API_KEY"
BASE_URL = "https://api.easyenrichment.com"

def enrich_transaction(description):
    response = requests.post(
        f"{BASE_URL}/enrich",
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json"
        },
        json={"description": description}
    )
    return response.json()

result = enrich_transaction("STARBUCKS STORE 12345")
print(result["data"]["merchant_name"])  # "Starbucks"
```

### Node.js

```javascript
const API_KEY = 'YOUR_API_KEY';
const BASE_URL = 'https://api.easyenrichment.com';

async function enrichTransaction(description) {
  const response = await fetch(`${BASE_URL}/enrich`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ description })
  });
  return response.json();
}

const result = await enrichTransaction('STARBUCKS STORE 12345');
console.log(result.data.merchant_name); // "Starbucks"
```

### cURL

```bash
curl -X POST https://api.easyenrichment.com/enrich \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"description": "STARBUCKS STORE 12345"}'
```

---

## Support

- **Website:** [easyenrichment.com](https://easyenrichment.com)
- **Documentation:** [easyenrichment.com/docs](https://easyenrichment.com/docs)
- **Contact:** [easyenrichment.com/contact](https://easyenrichment.com/contact)

---

**License:** This documentation is publicly available. The API itself requires authentication.
