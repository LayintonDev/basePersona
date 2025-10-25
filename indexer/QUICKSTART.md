# 🚀 Quick Start Guide - Complete Sprint 2A

This guide will get your indexer up and running in **15 minutes**.

---

## Prerequisites

- [ ] Supabase account (https://supabase.com) - **5 min signup**
- [ ] Base Sepolia testnet ETH - **5 min from faucet**
- [ ] Node.js 18+ installed

---

## Step-by-Step Setup

### 1️⃣ Set Up Supabase (5 minutes)

```bash
# 1. Go to https://supabase.com/dashboard
# 2. Create new project: "basepersona-dev"
# 3. Wait for project to initialize (~2 min)
# 4. Go to SQL Editor
# 5. Copy contents of ../DATABASE_SCHEMA.sql
# 6. Paste and click RUN
# 7. Go to Settings > API and copy:
#    - Project URL
#    - service_role key (NOT anon key!)
```

### 2️⃣ Deploy Smart Contracts (5 minutes)

```bash
cd ../contracts

# Create .env
cat > .env << EOF
PRIVATE_KEY=your_private_key_here
BASE_TESTNET_RPC_URL=https://sepolia.base.org
EOF

# Get test ETH from faucet (while contracts compile)
# https://www.coinbase.com/faucets/base-ethereum-goerli-faucet

# Deploy contracts
forge script script/Deploy.s.sol \
  --rpc-url $BASE_TESTNET_RPC_URL \
  --broadcast

# Save the printed addresses!
```

### 3️⃣ Configure Indexer (2 minutes)

```bash
cd ../indexer

# Run setup script (automated!)
./setup.sh

# If setup.sh doesn't work, manually:
cp .env.example .env
# Edit .env with your values
```

Your `.env` should look like:

```env
BASE_WS_URL=wss://sepolia.base.org
BASE_RPC_URL=https://sepolia.base.org

# From Step 2
HANDLE_REGISTRY_ADDRESS=0x...
PROFILE_SBT_ADDRESS=0x...
TIP_VAULT_ADDRESS=0x...
REPUTATION_MANAGER_ADDRESS=0x...

# From Step 1
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGc...

LOG_LEVEL=info
NODE_ENV=development
```

### 4️⃣ Start Indexer (1 minute)

```bash
npm run dev
```

You should see:

```
✅ Supabase client initialized
✅ WebSocket provider connected to Base
✅ All event listeners active and monitoring blockchain
```

### 5️⃣ Test It! (2 minutes)

In a **new terminal**:

```bash
cd ../contracts

forge script script/TestIndexer.s.sol \
  --rpc-url $BASE_TESTNET_RPC_URL \
  --broadcast
```

**Check indexer logs** - you should see:

```
Processing HandleClaimed: testuser... -> 0x...
Successfully indexed profile for testuser...
Processing ProfileMinted: tokenId=1 owner=0x...
Processing TipSent: 0x... -> 0x... (1000000000000000)
Processing BadgeMinted: BRONZE -> 0x...
```

**Check Supabase** - Table Editor should show:

- ✅ New row in `profiles`
- ✅ New row in `reputation`
- ✅ New row in `tips`
- ✅ New row in `badges`

---

## ✅ Success Criteria

You've completed Sprint 2A when:

- [x] Supabase database deployed
- [x] Smart contracts deployed to Base Sepolia
- [x] Indexer starts without errors
- [x] Test transactions are indexed
- [x] Data appears in Supabase tables

---

## 🐛 Troubleshooting

### "Cannot connect to Supabase"

- Check `SUPABASE_URL` has `https://`
- Use `service_role` key, NOT `anon` key
- Verify project is active in Supabase dashboard

### "WebSocket connection failed"

- Check `BASE_WS_URL=wss://sepolia.base.org` (wss not https!)
- Try alternative: `wss://base-sepolia.g.alchemy.com/v2/YOUR_KEY`

### "Events not being caught"

- Verify contract addresses match deployed contracts
- Check transactions confirmed on BaseScan
- Ensure you're on Base Sepolia (chain ID 84532)

### "Database insert errors"

- Run `DATABASE_SCHEMA.sql` in Supabase SQL Editor
- Check Table Editor shows all 4 tables
- Verify using `service_role` key

---

## 🎉 Next Steps

Once Sprint 2A is complete:

**Option 1**: Deploy to production

```bash
# Railway
railway login
railway init
railway up

# Or Render
# Connect GitHub repo via dashboard
```

**Option 2**: Continue to Sprint 2B

- Build Relayer/Paymaster service
- Enable gasless handle claims

**Option 3**: Continue to Sprint 2C

- Build REST API
- Expose data to frontend

---

## 📊 What You Built

✅ **Production-ready event indexer**

- Real-time blockchain monitoring
- Automatic reconnection
- Idempotent event processing
- Reputation calculation
- 4 event handlers

✅ **Normalized database**

- 4 optimized tables
- Row Level Security
- Efficient indexes
- Stored procedures

✅ **Testing infrastructure**

- Deployment scripts
- Test transaction scripts
- Verification tools

---

## 🔗 Useful Links

- **BaseScan (Sepolia)**: https://sepolia.basescan.org
- **Base Faucet**: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- **Supabase Docs**: https://supabase.com/docs
- **Deployment Guide**: See `DEPLOYMENT_GUIDE.md`

---

## 📝 Quick Commands Reference

```bash
# Start indexer
npm run dev

# Build for production
npm run build
npm start

# Check logs
tail -f combined.log
tail -f error.log

# Test compilation
npx tsc --noEmit

# Deploy contract
cd ../contracts && forge script script/Deploy.s.sol \
  --rpc-url $BASE_TESTNET_RPC_URL --broadcast

# Test indexer
cd ../contracts && forge script script/TestIndexer.s.sol \
  --rpc-url $BASE_TESTNET_RPC_URL --broadcast

# Check database
# Go to Supabase > Table Editor > profiles
```

---

**Estimated Time**: 15 minutes  
**Difficulty**: Beginner-friendly  
**Status**: Ready to go! 🚀
