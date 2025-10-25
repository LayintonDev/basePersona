# BasePersona Service Ports

## Port Configuration

| Service  | Port | URL                   | Purpose                            |
| -------- | ---- | --------------------- | ---------------------------------- |
| Frontend | 3000 | http://localhost:3000 | Next.js web application            |
| Relayer  | 3001 | http://localhost:3001 | Gasless transaction relayer        |
| API      | 3002 | http://localhost:3002 | Backend API (profiles, tips, etc.) |
| Indexer  | 3003 | http://localhost:3003 | Blockchain event indexer           |

## Starting the Services

### 1. Start the API (Port 3002)

```bash
cd api
npm run dev
```

Verify: http://localhost:3002/v1/health

### 2. Start the Relayer (Port 3001)

```bash
cd relayer
npm run dev
```

Verify: http://localhost:3001/health

### 3. Start the Indexer (Port 3003)

```bash
cd indexer
npm run dev
```

### 4. Start the Frontend (Port 3000)

```bash
cd basepersona
npm run dev
```

Visit: http://localhost:3000

## Service Dependencies

### Frontend (3000) depends on:

- ✅ API (3002) - for profiles, tips, reputation data
- ✅ Relayer (3001) - for gasless transactions (EOA wallets)
- ⚠️ Indexer (3003) - optional, for real-time event updates

### Relayer (3001) depends on:

- ✅ Base Sepolia RPC (configured in .env)
- ✅ TipVault, ReputationManager contracts

### API (3002) depends on:

- ✅ Supabase (database)

### Indexer (3003) depends on:

- ✅ Base Sepolia RPC
- ✅ Supabase (database)
- ✅ All smart contracts

## Troubleshooting

### Error: "EADDRINUSE: address already in use"

**Problem:** Port is already in use by another process

**Solution:**

```bash
# Find process using the port (e.g., 3000)
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use a different port in .env file
```

### Error: "Failed to fetch profiles"

**Problem:** Frontend can't reach API

**Solutions:**

1. Verify API is running: `curl http://localhost:3002/v1/health`
2. Check `.env.local` has correct API URL
3. Check CORS settings in API
4. Restart frontend after changing .env

### Error: "Gasless transaction failed"

**Problem:** Relayer service not responding

**Solutions:**

1. Verify relayer is running: `curl http://localhost:3001/health`
2. Check relayer wallet has ETH (Base Sepolia)
3. Verify contract addresses in relayer `.env`
4. Check relayer logs for errors

## Environment Variables

### Frontend (.env.local)

```bash
NEXT_PUBLIC_API_URL=http://localhost:3002/v1
NEXT_PUBLIC_RELAYER_URL=http://localhost:3001
```

### API (.env)

```bash
PORT=3002
```

### Relayer (.env)

```bash
PORT=3001
```

### Indexer (.env)

```bash
PORT=3003
```

## Health Check Endpoints

Check if services are running:

```bash
# API
curl http://localhost:3002/v1/health

# Relayer
curl http://localhost:3001/health

# Frontend (Next.js health check)
curl http://localhost:3000
```

## Quick Start (All Services)

Use terminal multiplexer or separate terminal windows:

```bash
# Terminal 1: API
cd api && npm run dev

# Terminal 2: Relayer
cd relayer && npm run dev

# Terminal 3: Frontend
cd basepersona && npm run dev

# Terminal 4: Indexer (optional)
cd indexer && npm run dev
```

## Deployment Ports (Production)

When deploying to production, update these URLs:

- Frontend: Your Vercel/Netlify URL
- API: Your API server URL (Railway, Render, etc.)
- Relayer: Your relayer server URL (keep private!)
- Indexer: Your indexer server URL (internal only)
