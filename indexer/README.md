# BasePersona Event Indexer

Real-time blockchain event indexer for BasePersona smart contracts on Base network.

## Overview

The indexer listens to smart contract events from the Base blockchain and writes structured data to Supabase for fast querying by the API and frontend.

## Features

- ✅ Real-time WebSocket connection to Base network
- ✅ Event handlers for all 4 core contracts
- ✅ Automatic reconnection with exponential backoff
- ✅ Idempotency checks (prevent duplicate processing)
- ✅ Reputation score calculation
- ✅ Comprehensive logging with Winston
- ✅ TypeScript with strict typing

## Architecture

```
Base Blockchain (WebSocket)
    ↓
Event Listener Service
    ↓
Event Handlers (handleClaimed, tipSent, etc.)
    ↓
Supabase Database
```

## Installation

```bash
cd indexer
npm install
```

## Configuration

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

2. Fill in the required values:

```env
BASE_WS_URL=wss://sepolia.base.org
HANDLE_REGISTRY_ADDRESS=0x... (from Phase 1 deployment)
PROFILE_SBT_ADDRESS=0x...
TIP_VAULT_ADDRESS=0x...
REPUTATION_MANAGER_ADDRESS=0x...
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
```

## Database Setup

Run the SQL schema in Supabase:

```bash
psql $DATABASE_URL < ../DATABASE_SCHEMA.sql
```

Or paste the contents of `DATABASE_SCHEMA.sql` into the Supabase SQL editor.

## Usage

### Development

```bash
npm run dev
```

### Production

```bash
npm run build
npm start
```

## Event Handlers

### HandleClaimed

- **Contract**: HandleRegistry
- **Event**: `HandleClaimed(address owner, string handle, string metadataCID)`
- **Action**: Creates profile entry, initializes reputation

### ProfileMinted

- **Contract**: ProfileSBT
- **Event**: `ProfileMinted(address owner, uint256 tokenId, string metadataCID)`
- **Action**: Updates profile with SBT token data

### TipSent

- **Contract**: TipVault
- **Event**: `TipSent(address from, address to, address token, uint256 amount, string memo)`
- **Action**: Records tip, updates reputation (+1 sender, +2 receiver)

### BadgeMinted

- **Contract**: ReputationManager
- **Event**: `BadgeMinted(address recipient, string badgeType, uint256 tokenId)`
- **Action**: Records badge, updates reputation based on tier

## Reputation Scoring

| Action          | Points |
| --------------- | ------ |
| Send tip        | +1     |
| Receive tip     | +2     |
| Bronze badge    | +10    |
| Silver badge    | +25    |
| Gold badge      | +50    |
| Platinum badge  | +100   |
| Diamond badge   | +200   |
| Legendary badge | +500   |
| Founder badge   | +1000  |

### Reputation Tiers

| Tier      | Score Range |
| --------- | ----------- |
| Bronze    | 0-99        |
| Silver    | 100-499     |
| Gold      | 500-999     |
| Platinum  | 1000-4999   |
| Diamond   | 5000-9999   |
| Legendary | 10000+      |

## Monitoring

### Health Checks

The indexer logs the following:

- Current block number on startup
- Successful event processing
- Reconnection attempts
- Errors with full stack traces

### Logs

- `combined.log` - All logs
- `error.log` - Errors only
- Console output (colorized)

## Error Handling

- **Duplicate events**: Silently skipped with warning log
- **Database errors**: Retry with exponential backoff (3 attempts)
- **Connection errors**: Auto-reconnect up to 10 times
- **Fatal errors**: Exit with code 1 for restart by process manager

## Deployment

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
CMD ["npm", "start"]
```

### Railway/Render

1. Connect GitHub repository
2. Set environment variables
3. Deploy with `npm start` command

### Manual (PM2)

```bash
npm install -g pm2
pm2 start dist/index.js --name basepersona-indexer
pm2 save
pm2 startup
```

## Troubleshooting

### Indexer not receiving events

1. Check WebSocket URL is correct
2. Verify contract addresses match deployed contracts
3. Confirm transactions are being sent on-chain
4. Check logs for connection errors

### Database insert failures

1. Verify Supabase service key has correct permissions
2. Check RLS policies allow service role inserts
3. Confirm schema matches expected structure

### High memory usage

1. Add memory limits in Docker/PM2
2. Consider batch processing for historical events
3. Implement event log cleanup for old events

## Development

### Adding New Event Handler

1. Create handler in `src/handlers/newEvent.ts`
2. Add event listener in `src/services/eventListener.ts`
3. Update database schema if needed
4. Test with actual transactions

### Testing

```bash
# Run a test transaction on testnet
forge script script/TestTip.s.sol --rpc-url $BASE_TESTNET_RPC_URL --broadcast

# Check indexer logs for event processing
# Query Supabase to confirm data was written
```

## Performance

- **Latency**: ~1-5 seconds from tx confirmation to database write
- **Throughput**: ~100 events/second
- **Memory**: ~50-100MB typical
- **CPU**: Minimal (<5%)

## Security

- ✅ Service key stored in environment variables
- ✅ No user authentication (service-to-service only)
- ✅ Rate limiting not needed (blockchain is rate limiter)
- ✅ Input validation via TypeScript types
- ✅ SQL injection prevented by Supabase parameterization

## License

MIT

## Support

For issues, see `docs/` or open GitHub issue.
