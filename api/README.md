# BasePersona REST API

REST API for querying indexed BasePersona blockchain data.

## 🚀 Features

- **Profile Queries**: Fetch profiles by handle or wallet address
- **Reputation System**: Get reputation scores and tiers
- **Tips**: Query sent/received tips with pagination
- **Badges**: Fetch earned badges
- **Activity Feed**: Get recent blockchain events
- **Response Caching**: Built-in caching with node-cache
- **Rate Limiting**: Protect API from abuse
- **Request Logging**: Winston logger for monitoring
- **Error Handling**: Standardized error responses
- **TypeScript**: Fully typed for better DX

## 📋 Prerequisites

- Node.js 18+
- Running Indexer service (Sprint 2A)
- Supabase database with indexed data

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env with your Supabase credentials
nano .env
```

## 🔧 Configuration

Edit `.env` file:

```env
# Server
PORT=3000
NODE_ENV=development

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# Cache (in seconds)
CACHE_TTL=300
CACHE_CHECK_PERIOD=60

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info

# CORS
CORS_ORIGIN=*
```

## 🎯 Usage

### Development

```bash
npm run dev
```

Server will start at `http://localhost:3000` with auto-reload on file changes.

### Production

```bash
# Build
npm run build

# Start
npm start
```

## 📡 API Endpoints

### Health Check

```bash
GET /v1/health
```

**Response**:

```json
{
  "success": true,
  "message": "BasePersona API is running",
  "timestamp": "2025-10-22T10:00:00.000Z"
}
```

---

### Profile Endpoints

#### Get Profile by Handle

```bash
GET /v1/profile/:handle
```

**Example**:

```bash
curl http://localhost:3000/v1/profile/vitalik
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "address": "0x123...",
    "handle": "vitalik",
    "metadata_cid": "QmXxx...",
    "token_id": 1,
    "created_at": "2025-10-22T10:00:00.000Z",
    "updated_at": "2025-10-22T10:00:00.000Z"
  },
  "cached": false
}
```

#### Get Profile by Address

```bash
GET /v1/profile/address/:address
```

**Example**:

```bash
curl http://localhost:3000/v1/profile/address/0x123...
```

#### Get All Profiles

```bash
GET /v1/profiles?limit=50&offset=0
```

**Query Parameters**:

- `limit` (optional, default: 50): Number of results
- `offset` (optional, default: 0): Pagination offset

**Response**:

```json
{
  "success": true,
  "profiles": [...],
  "total": 100,
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 100
  },
  "cached": false
}
```

#### Search Profiles

```bash
GET /v1/profiles/search?q=vita&limit=20
```

**Query Parameters**:

- `q` (required): Search query
- `limit` (optional, default: 20): Max results

---

### Reputation Endpoints

#### Get Reputation by Address

```bash
GET /v1/reputation/:address
```

**Example**:

```bash
curl http://localhost:3000/v1/reputation/0x123...
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "address": "0x123...",
    "score": 1000,
    "tier": 2,
    "tips_received": 50,
    "tips_sent": 30,
    "badges_count": 5,
    "created_at": "2025-10-22T10:00:00.000Z",
    "updated_at": "2025-10-22T10:00:00.000Z"
  },
  "cached": false
}
```

---

### Tips Endpoints

#### Get All Tips for Address

```bash
GET /v1/tips/:address?limit=50&offset=0
```

Returns both sent and received tips.

#### Get Tips Sent

```bash
GET /v1/tips/:address/sent?limit=50&offset=0
```

#### Get Tips Received

```bash
GET /v1/tips/:address/received?limit=50&offset=0
```

**Response**:

```json
{
  "success": true,
  "tips": [
    {
      "id": "uuid",
      "tx_hash": "0xabc...",
      "from_address": "0x123...",
      "to_address": "0x456...",
      "amount": "1000000000000000000",
      "block_number": 123456,
      "timestamp": "2025-10-22T10:00:00.000Z"
    }
  ],
  "total": 100,
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 100
  },
  "cached": false
}
```

---

### Badges Endpoints

#### Get Badges for Address

```bash
GET /v1/badges/:address?limit=50&offset=0
```

**Response**:

```json
{
  "success": true,
  "badges": [
    {
      "id": "uuid",
      "tx_hash": "0xabc...",
      "recipient": "0x123...",
      "badge_tier": 2,
      "block_number": 123456,
      "timestamp": "2025-10-22T10:00:00.000Z"
    }
  ],
  "total": 5,
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 5
  },
  "cached": false
}
```

---

### Feed Endpoints

#### Get Activity Feed

```bash
GET /v1/feed?limit=50&offset=0
```

Returns recent events across all contracts (tips, badges, profiles).

**Response**:

```json
{
  "success": true,
  "activities": [
    {
      "id": "uuid",
      "type": "tip",
      "tx_hash": "0xabc...",
      "from_address": "0x123...",
      "to_address": "0x456...",
      "amount": "1000000000000000000",
      "timestamp": "2025-10-22T10:00:00.000Z",
      "block_number": 123456
    },
    {
      "id": "uuid",
      "type": "badge",
      "tx_hash": "0xdef...",
      "to_address": "0x789...",
      "badge_tier": 2,
      "timestamp": "2025-10-22T09:55:00.000Z",
      "block_number": 123450
    }
  ],
  "total": 200,
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 200
  },
  "cached": false
}
```

---

## 🎭 Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message"
}
```

**Status Codes**:

- `200` - Success
- `400` - Bad Request
- `404` - Not Found
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

---

## 🚦 Rate Limiting

Default limits:

- **100 requests per minute** per IP
- Applies to all `/v1/*` routes

Exceeded limits return:

```json
{
  "success": false,
  "error": "Too many requests from this IP, please try again later"
}
```

---

## 💾 Caching

Responses are cached to reduce database load:

- **Profiles**: 5 minutes (300s)
- **Reputation**: 5 minutes
- **Tips**: 1 minute (60s)
- **Badges**: 5 minutes
- **Feed**: 30 seconds
- **Search**: 2 minutes

Cache hit/miss indicated in response:

```json
{
  "success": true,
  "data": {...},
  "cached": true  // ← Cache hit
}
```

---

## 📊 Logging

Winston logger outputs to:

- **Console**: Colorized, real-time
- **combined.log**: All logs
- **error.log**: Errors only

Log format:

```
2025-10-22 10:00:00 [basepersona-api] info: Request completed {
  "method": "GET",
  "path": "/v1/profile/vitalik",
  "status": 200,
  "duration": "45ms"
}
```

---

## 🧪 Testing

```bash
# Test health endpoint
curl http://localhost:3000/v1/health

# Test profile by handle
curl http://localhost:3000/v1/profile/testuser

# Test profile by address
curl http://localhost:3000/v1/profile/address/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B

# Test reputation
curl http://localhost:3000/v1/reputation/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B

# Test feed
curl http://localhost:3000/v1/feed?limit=10
```

---

## 🏗️ Project Structure

```
api/
├── src/
│   ├── config/          # Configuration
│   │   └── index.ts
│   ├── controllers/     # Route controllers
│   │   ├── profile.controller.ts
│   │   ├── reputation.controller.ts
│   │   ├── tip.controller.ts
│   │   ├── badge.controller.ts
│   │   └── feed.controller.ts
│   ├── middleware/      # Express middleware
│   │   ├── errorHandler.ts
│   │   └── requestLogger.ts
│   ├── routes/          # API routes
│   │   ├── profile.routes.ts
│   │   ├── reputation.routes.ts
│   │   ├── tip.routes.ts
│   │   ├── badge.routes.ts
│   │   ├── feed.routes.ts
│   │   └── index.ts
│   ├── services/        # Business logic
│   │   ├── supabase.ts
│   │   ├── database.ts
│   │   └── cache.ts
│   ├── utils/           # Utilities
│   │   └── logger.ts
│   ├── app.ts           # Express app setup
│   └── index.ts         # Entry point
├── .env                 # Environment variables
├── .env.example         # Environment template
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Deployment

### Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
railway init

# Add environment variables
railway variables set SUPABASE_URL=...
railway variables set SUPABASE_SERVICE_KEY=...

# Deploy
railway up
```

### Render

1. Create new Web Service
2. Connect GitHub repo
3. Set build command: `npm install && npm run build`
4. Set start command: `npm start`
5. Add environment variables
6. Deploy

---

## 📝 Notes

- **Requires running indexer** to populate database
- **Supabase service key** needed for database access
- **Cache reduces load** on database significantly
- **Rate limiting** protects against abuse
- **All addresses normalized** to lowercase for consistency

---

## 🔗 Related Services

- **Indexer** (Sprint 2A): `/home/layintondeveloper/Desktop/basePersona/indexer`
- **Relayer** (Sprint 2B): `/home/layintondeveloper/Desktop/basePersona/relayer`
- **Contracts**: `/home/layintondeveloper/Desktop/basePersona/contracts`

---

## 📚 Tech Stack

- **Express.js** - Web framework
- **TypeScript** - Type safety
- **Supabase** - Database
- **Winston** - Logging
- **node-cache** - In-memory caching
- **Helmet** - Security headers
- **CORS** - Cross-origin requests
- **express-rate-limit** - Rate limiting
- **compression** - Response compression

---

**Built for BasePersona - Sprint 2C** 🚀
