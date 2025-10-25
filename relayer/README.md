# BasePersona Relayer Service

**Gasless transaction service for handle claims**

The relayer service enables users to claim handles without paying gas fees by accepting signed messages and executing transactions on their behalf. This is a critical feature for onboarding users who don't have ETH.

## 🏗️ Architecture

```
┌─────────────┐         ┌──────────────┐         ┌────────────────┐
│   Frontend  │ ─────▶  │   Relayer    │ ─────▶  │ HandleRegistry │
│  (Next.js)  │  Signed │  (Express)   │  Tx+Gas │   (Contract)   │
└─────────────┘  Message└──────────────┘         └────────────────┘
                                │
                                │ Monitors
                                ▼
                        ┌──────────────┐
                        │  Gas Balance │
                        │   Tracking   │
                        └──────────────┘
```

## ✨ Features

- **Gasless Claims**: Users claim handles without paying gas
- **EIP-191 Signature Verification**: Secure message signing with personal_sign
- **Rate Limiting**: 3 claims per address per 24 hours
- **Gas Monitoring**: Automatic balance tracking and alerts
- **Idempotency**: Prevents duplicate transactions
- **Handle Validation**: Real-time handle availability checking
- **Production-Ready**: Winston logging, error handling, graceful shutdown

## 📋 API Endpoints

### POST `/v1/relayer/claim`

Submit a signed handle claim request.

**Request:**

```json
{
  "handle": "alice",
  "metadataCID": "QmXxx...",
  "timestamp": 1234567890,
  "nonce": "random-uuid-here",
  "signature": "0xabc..."
}
```

**Signature Generation (Frontend):**

```typescript
import { ethers } from "ethers";

// 1. Prepare the message
const message = JSON.stringify({
  action: "CLAIM_HANDLE",
  handle: "alice",
  metadataCID: "QmXxx...",
  timestamp: Math.floor(Date.now() / 1000),
  nonce: crypto.randomUUID(),
});

// 2. Sign with user's wallet
const signer = provider.getSigner();
const signature = await signer.signMessage(message);

// 3. Submit to relayer
const response = await fetch("http://localhost:3001/v1/relayer/claim", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    handle: "alice",
    metadataCID: "QmXxx...",
    timestamp: Math.floor(Date.now() / 1000),
    nonce: crypto.randomUUID(),
    signature,
  }),
});
```

**Response:**

```json
{
  "success": true,
  "txHash": "0x123...",
  "message": "Handle claim transaction submitted successfully",
  "handle": "alice",
  "status": "pending",
  "explorer": "https://sepolia.basescan.org/tx/0x123..."
}
```

**Rate Limits:**

- 3 claims per address per 24 hours
- 10 requests per IP per hour

### GET `/v1/relayer/status`

Check relayer gas balance and status.

**Response:**

```json
{
  "success": true,
  "relayer": {
    "balance": "0.123",
    "isLow": false,
    "isCritical": false,
    "estimatedGasPerClaim": "0.0001"
  },
  "network": "Base Sepolia",
  "chainId": 84532
}
```

### GET `/v1/relayer/check/:handle`

Check if a handle is available.

**Response:**

```json
{
  "success": true,
  "handle": "alice",
  "available": true
}
```

### GET `/health`

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "service": "basepersona-relayer",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 12345
}
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Deployed HandleRegistry contract
- Base Sepolia RPC URL
- Funded relayer wallet (0.1+ ETH recommended)

### Installation

```bash
cd relayer
npm install
```

### Configuration

1. Copy environment template:

```bash
cp .env.example .env
```

2. Configure environment variables:

```env
# Base Network
BASE_RPC_URL=https://sepolia.base.org

# Relayer wallet (will pay gas for users)
RELAYER_PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE

# Contract address from Phase 1 deployment
HANDLE_REGISTRY_ADDRESS=0xYOUR_CONTRACT_ADDRESS

# Server configuration
PORT=3001
NODE_ENV=development

# Rate limiting (3 claims per 24 hours)
RATE_LIMIT_WINDOW_MS=86400000
RATE_LIMIT_MAX_REQUESTS=3

# Gas monitoring
MIN_BALANCE_ETH=0.01
LOW_BALANCE_THRESHOLD_ETH=0.05

# Signature expiry (5 minutes)
SIGNATURE_EXPIRY_SECONDS=300

# Logging
LOG_LEVEL=info
```

### Run Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3001`.

### Build for Production

```bash
npm run build
npm start
```

## 🔒 Security

### Signature Validation

The relayer verifies EIP-191 signatures using `personal_sign`:

1. **Message Format**: JSON with action, handle, metadataCID, timestamp, nonce
2. **Timestamp Check**: Must be within 5 minutes
3. **Nonce**: Prevents replay attacks (should be unique per request)
4. **Signature Recovery**: Extracts user address from signature
5. **Format Validation**: Ensures handle meets requirements

### Rate Limiting

- **Per-Address Limit**: 3 claims per 24 hours (prevents spam)
- **Per-IP Limit**: 10 requests per hour (DDoS protection)
- **Response Headers**: `Retry-After` header included when limited

### Gas Security

- **Balance Monitoring**: Checks every 5 minutes
- **Low Balance Alert**: Warning when < 0.05 ETH
- **Critical Alert**: Error when < 0.01 ETH
- **Automatic Rejection**: Stops processing when funds are low

## 📊 Monitoring

### Logs

The relayer creates three log files:

- `error.log` - Error messages only
- `combined.log` - All log levels
- `console` - Colorized output for development

### Log Levels

- `error` - Critical errors
- `warn` - Low balance warnings, rate limits
- `info` - Request logs, transactions
- `debug` - Signature validation details

### Key Metrics to Monitor

- **Relayer Balance**: Should stay above 0.05 ETH
- **Transaction Success Rate**: Track failed vs successful claims
- **Rate Limit Hits**: Monitor spam attempts
- **Response Times**: Ensure fast claim processing

## 🔧 Configuration Options

### Environment Variables

| Variable                    | Description                   | Default        | Required |
| --------------------------- | ----------------------------- | -------------- | -------- |
| `BASE_RPC_URL`              | Base Sepolia RPC endpoint     | -              | ✅       |
| `RELAYER_PRIVATE_KEY`       | Private key of relayer wallet | -              | ✅       |
| `HANDLE_REGISTRY_ADDRESS`   | Contract address              | -              | ✅       |
| `PORT`                      | Server port                   | 3001           | ❌       |
| `NODE_ENV`                  | Environment                   | development    | ❌       |
| `RATE_LIMIT_WINDOW_MS`      | Rate limit window             | 86400000 (24h) | ❌       |
| `RATE_LIMIT_MAX_REQUESTS`   | Max claims per window         | 3              | ❌       |
| `MIN_BALANCE_ETH`           | Critical balance threshold    | 0.01           | ❌       |
| `LOW_BALANCE_THRESHOLD_ETH` | Low balance warning           | 0.05           | ❌       |
| `SIGNATURE_EXPIRY_SECONDS`  | Signature validity            | 300 (5min)     | ❌       |
| `LOG_LEVEL`                 | Logging verbosity             | info           | ❌       |
| `ALLOWED_ORIGINS`           | CORS origins                  | localhost:3000 | ❌       |

### Rate Limit Customization

For production, you may want to adjust rate limits:

```env
# Allow 5 claims per 48 hours
RATE_LIMIT_WINDOW_MS=172800000
RATE_LIMIT_MAX_REQUESTS=5
```

## 🧪 Testing

### Manual Testing

1. **Start the relayer**:

```bash
npm run dev
```

2. **Check health**:

```bash
curl http://localhost:3001/health
```

3. **Check status**:

```bash
curl http://localhost:3001/v1/relayer/status
```

4. **Check handle availability**:

```bash
curl http://localhost:3001/v1/relayer/check/alice
```

5. **Test claim** (requires signature):

```bash
curl -X POST http://localhost:3001/v1/relayer/claim \
  -H "Content-Type: application/json" \
  -d '{
    "handle": "alice",
    "metadataCID": "QmXxx...",
    "timestamp": 1234567890,
    "nonce": "unique-id",
    "signature": "0xabc..."
  }'
```

### Integration Testing

Use the test script from Sprint 2A:

```bash
cd ../contracts
forge script script/TestIndexer.s.sol --rpc-url $BASE_RPC_URL --broadcast
```

This will:

1. Claim a handle
2. Trigger HandleClaimed event
3. Relayer processes the transaction
4. Indexer picks up the event

## 🚨 Error Handling

### Error Response Format

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "message": "Detailed explanation"
}
```

### Error Codes

| Code                 | Status | Description                   |
| -------------------- | ------ | ----------------------------- |
| `VALIDATION_ERROR`   | 400    | Invalid request parameters    |
| `SIGNATURE_ERROR`    | 401    | Invalid or expired signature  |
| `RATE_LIMIT_ERROR`   | 429    | Rate limit exceeded           |
| `INSUFFICIENT_FUNDS` | 503    | Relayer out of gas            |
| `TRANSACTION_ERROR`  | 500    | Blockchain transaction failed |

## 📦 Deployment

### Railway (Recommended)

1. **Create Railway project**:

```bash
npm i -g railway
railway login
railway init
```

2. **Set environment variables** in Railway dashboard

3. **Deploy**:

```bash
railway up
```

### Docker

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist

EXPOSE 3001
CMD ["node", "dist/index.js"]
```

Build and run:

```bash
docker build -t basepersona-relayer .
docker run -p 3001:3001 --env-file .env basepersona-relayer
```

### Manual Deployment

1. **Build**:

```bash
npm run build
```

2. **Start with PM2**:

```bash
npm i -g pm2
pm2 start dist/index.js --name basepersona-relayer
pm2 save
pm2 startup
```

## 🔗 Integration with Frontend

### React Hook Example

```typescript
import { useWallet } from "@/hooks/useWallet";
import { ethers } from "ethers";

export function useRelayer() {
  const { signer } = useWallet();

  async function claimHandle(handle: string, metadataCID: string) {
    // 1. Create message
    const message = JSON.stringify({
      action: "CLAIM_HANDLE",
      handle: handle.toLowerCase(),
      metadataCID,
      timestamp: Math.floor(Date.now() / 1000),
      nonce: crypto.randomUUID(),
    });

    // 2. Sign message
    const signature = await signer.signMessage(message);

    // 3. Submit to relayer
    const response = await fetch("http://localhost:3001/v1/relayer/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        handle: handle.toLowerCase(),
        metadataCID,
        timestamp: Math.floor(Date.now() / 1000),
        nonce: crypto.randomUUID(),
        signature,
      }),
    });

    return response.json();
  }

  return { claimHandle };
}
```

## 📖 Architecture Details

### Request Flow

```
1. User → Frontend: Enter handle name
2. Frontend → IPFS: Upload metadata
3. Frontend → Wallet: Sign message
4. Frontend → Relayer: Submit signed request
5. Relayer → Validation: Verify signature, check rate limits
6. Relayer → Blockchain: Execute claimHandle transaction
7. Relayer → Frontend: Return transaction hash
8. Frontend → User: Show pending status
9. Indexer → Database: Pick up event and index
10. Frontend → API: Query profile (Sprint 2C)
```

### Security Considerations

1. **Private Key Security**: Never commit `.env` to git
2. **Rate Limiting**: Prevents spam and abuse
3. **Signature Expiry**: Prevents replay attacks
4. **Gas Monitoring**: Prevents service disruption
5. **CORS Configuration**: Only allow trusted origins
6. **Helmet Middleware**: Sets security headers

## 📝 Next Steps

After deploying the relayer:

1. **Sprint 2C**: Build REST API for querying indexed data
2. **Phase 3**: Integrate relayer into frontend UI
3. **Phase 4**: Create SDK with relayer abstraction
4. **Phase 5**: Production deployment and monitoring

## 🤝 Contributing

See the main project README for contribution guidelines.

## 📄 License

MIT License - See LICENSE file for details.
