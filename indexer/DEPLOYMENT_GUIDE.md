# 🚀 Indexer Deployment Guide - Sprint 2A Completion

This guide will help you complete Sprint 2A by deploying the database and configuring the indexer.

---

## ✅ Prerequisites Checklist

Before starting, ensure you have:

- [ ] Supabase account created (https://supabase.com)
- [ ] Supabase project created
- [ ] Base Sepolia testnet ETH (from faucet)
- [ ] Phase 1 contracts deployed to Base Sepolia (or ready to deploy)
- [ ] Node.js 18+ installed
- [ ] Git configured

---

## Step 1: Set Up Supabase Database

### 1.1 Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in details:
   - **Name**: `basepersona-dev` (or your choice)
   - **Database Password**: (save this securely!)
   - **Region**: Choose closest to you
   - **Plan**: Free tier is fine for development
4. Click "Create new project" (takes ~2 minutes)

### 1.2 Deploy Database Schema

**Option A: Using Supabase SQL Editor (Recommended)**

1. In your Supabase project dashboard, click **"SQL Editor"** in left sidebar
2. Click **"New Query"**
3. Open `DATABASE_SCHEMA.sql` from project root
4. Copy entire contents
5. Paste into SQL Editor
6. Click **"RUN"** (or press Ctrl+Enter)
7. You should see: `Success. No rows returned`

**Option B: Using psql CLI**

```bash
# Get connection string from Supabase:
# Settings > Database > Connection string > URI

export DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@[YOUR-PROJECT-REF].supabase.co:5432/postgres"

psql $DATABASE_URL < DATABASE_SCHEMA.sql
```

### 1.3 Verify Tables Created

In Supabase dashboard:

1. Go to **"Table Editor"**
2. You should see these tables:
   - ✅ `profiles`
   - ✅ `reputation`
   - ✅ `tips`
   - ✅ `badges`

### 1.4 Get Supabase Credentials

1. Go to **"Settings" > "API"**
2. Copy these values (you'll need them later):
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: (starts with `eyJ...`)
   - **service_role key**: (starts with `eyJ...`) ⚠️ Keep this secret!

---

## Step 2: Deploy Smart Contracts (if not done)

If you haven't deployed Phase 1 contracts yet:

### 2.1 Configure Deployment Wallet

```bash
cd contracts

# Create .env if it doesn't exist
cat > .env << EOF
PRIVATE_KEY=your_private_key_here
BASE_TESTNET_RPC_URL=https://sepolia.base.org
BASESCAN_API_KEY=your_basescan_api_key (optional for verification)
EOF
```

### 2.2 Get Base Sepolia ETH

Get test ETH from faucet:

- **Coinbase Faucet**: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- **Alchemy Faucet**: https://www.alchemy.com/faucets/base-sepolia

### 2.3 Create Deployment Script

Create `contracts/script/Deploy.s.sol`:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/HandleRegistry.sol";
import "../src/ProfileSBT.sol";
import "../src/TipVault.sol";
import "../src/ReputationManager.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);

        // Deploy contracts
        HandleRegistry handleRegistry = new HandleRegistry();
        console.log("HandleRegistry deployed to:", address(handleRegistry));

        ProfileSBT profileSBT = new ProfileSBT();
        console.log("ProfileSBT deployed to:", address(profileSBT));

        TipVault tipVault = new TipVault();
        console.log("TipVault deployed to:", address(tipVault));

        ReputationManager reputationManager = new ReputationManager();
        console.log("ReputationManager deployed to:", address(reputationManager));

        vm.stopBroadcast();

        // Save addresses to file
        string memory addresses = string(abi.encodePacked(
            "HANDLE_REGISTRY_ADDRESS=", vm.toString(address(handleRegistry)), "\n",
            "PROFILE_SBT_ADDRESS=", vm.toString(address(profileSBT)), "\n",
            "TIP_VAULT_ADDRESS=", vm.toString(address(tipVault)), "\n",
            "REPUTATION_MANAGER_ADDRESS=", vm.toString(address(reputationManager)), "\n"
        ));

        vm.writeFile("deployed-addresses.txt", addresses);
    }
}
```

### 2.4 Deploy Contracts

```bash
cd contracts

forge script script/Deploy.s.sol \
  --rpc-url $BASE_TESTNET_RPC_URL \
  --broadcast \
  --slow

# Contracts will be deployed!
# Copy the addresses printed to console
```

### 2.5 Verify Contracts (Optional but Recommended)

```bash
# For each contract, run:
forge verify-contract \
  --chain-id 84532 \
  --compiler-version v0.8.20 \
  <CONTRACT_ADDRESS> \
  src/<CONTRACT_NAME>.sol:<CONTRACT_NAME>

# Example:
forge verify-contract \
  --chain-id 84532 \
  --compiler-version v0.8.20 \
  0x1234... \
  src/HandleRegistry.sol:HandleRegistry
```

---

## Step 3: Configure Indexer Environment

### 3.1 Create .env File

```bash
cd indexer
cp .env.example .env
```

### 3.2 Fill in Environment Variables

Edit `indexer/.env` with your values:

```env
# Base Network Configuration
BASE_WS_URL=wss://sepolia.base.org
BASE_RPC_URL=https://sepolia.base.org

# Contract Addresses (from Step 2.4 deployment)
HANDLE_REGISTRY_ADDRESS=0x...
PROFILE_SBT_ADDRESS=0x...
TIP_VAULT_ADDRESS=0x...
REPUTATION_MANAGER_ADDRESS=0x...

# Supabase Configuration (from Step 1.4)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_KEY=eyJhbGc...

# Logging
LOG_LEVEL=info
NODE_ENV=development
```

### 3.3 Verify Configuration

```bash
cd indexer

# Check all env vars are set
node -e "
require('dotenv').config();
const required = [
  'BASE_WS_URL',
  'HANDLE_REGISTRY_ADDRESS',
  'PROFILE_SBT_ADDRESS',
  'TIP_VAULT_ADDRESS',
  'REPUTATION_MANAGER_ADDRESS',
  'SUPABASE_URL',
  'SUPABASE_SERVICE_KEY'
];
const missing = required.filter(key => !process.env[key]);
if (missing.length > 0) {
  console.error('❌ Missing required env vars:', missing);
  process.exit(1);
} else {
  console.log('✅ All required env vars are set!');
}
"
```

---

## Step 4: Test Indexer Locally

### 4.1 Start Indexer

```bash
cd indexer
npm run dev
```

You should see:

```
[indexer] 🚀 Starting BasePersona Indexer...
[indexer] ✅ Supabase client initialized
[indexer] ✅ WebSocket provider connected to Base
[indexer] Current block number: 123456
[indexer] ✅ All event listeners active and monitoring blockchain
[indexer] ✅ Indexer is now running and listening for events...
```

### 4.2 Execute Test Transaction

In a **new terminal**:

```bash
cd contracts

# Create a test script
cat > script/TestClaim.s.sol << 'EOF'
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/HandleRegistry.sol";

contract TestClaimScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address handleRegistryAddr = vm.envAddress("HANDLE_REGISTRY_ADDRESS");

        vm.startBroadcast(deployerPrivateKey);

        HandleRegistry registry = HandleRegistry(handleRegistryAddr);
        registry.claimHandle("testuser", "QmTestMetadata123");

        console.log("Handle claimed!");

        vm.stopBroadcast();
    }
}
EOF

# Run test claim
forge script script/TestClaim.s.sol \
  --rpc-url $BASE_TESTNET_RPC_URL \
  --broadcast
```

### 4.3 Verify Indexer Caught Event

Check the indexer terminal. You should see:

```
[indexer] Processing HandleClaimed: testuser -> 0x...
[indexer] Successfully indexed profile for testuser
```

### 4.4 Verify Data in Supabase

1. Go to Supabase dashboard
2. Click **"Table Editor"** > **"profiles"**
3. You should see a new row with:
   - `address`: 0x... (your wallet)
   - `handle`: testuser
   - `metadata_cid`: QmTestMetadata123
   - `created_at`: (current timestamp)

**✅ SUCCESS!** Your indexer is working!

---

## Step 5: Deploy Indexer to Production

### Option A: Deploy to Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
cd indexer
railway init

# Deploy
railway up

# Set environment variables
railway variables set BASE_WS_URL=wss://sepolia.base.org
railway variables set SUPABASE_URL=https://xxxxx.supabase.co
railway variables set SUPABASE_SERVICE_KEY=eyJhbGc...
# ... set all other variables

# Check logs
railway logs
```

### Option B: Deploy to Render

1. Go to https://render.com/dashboard
2. Click **"New +" > "Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `basepersona-indexer`
   - **Region**: Choose closest to you
   - **Root Directory**: `indexer`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
5. Add environment variables (same as .env)
6. Click **"Create Web Service"**

### Option C: Deploy with Docker

```bash
# Create Dockerfile in indexer/
cat > indexer/Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

CMD ["npm", "start"]
EOF

# Build and run
cd indexer
docker build -t basepersona-indexer .
docker run -d --env-file .env basepersona-indexer
```

---

## Step 6: Set Up Monitoring

### 6.1 Add Health Check Endpoint

Create `indexer/src/healthCheck.ts`:

```typescript
import express from "express";
import { logger } from "./utils/logger";

const app = express();
const PORT = process.env.HEALTH_CHECK_PORT || 3000;

let lastProcessedBlock = 0;
let isHealthy = true;

export function updateHealthStatus(blockNumber: number) {
  lastProcessedBlock = blockNumber;
  isHealthy = true;
}

app.get("/health", (req, res) => {
  const now = Date.now();
  const blockAge = now - lastProcessedBlock;

  // If we haven't processed a block in 5 minutes, something's wrong
  const healthy = isHealthy && blockAge < 5 * 60 * 1000;

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "unhealthy",
    lastProcessedBlock,
    blockAge: `${Math.floor(blockAge / 1000)}s ago`,
    uptime: process.uptime(),
  });
});

export function startHealthCheckServer() {
  app.listen(PORT, () => {
    logger.info(`Health check server running on port ${PORT}`);
  });
}
```

### 6.2 Set Up Uptime Monitoring

Use **UptimeRobot** (free):

1. Go to https://uptimerobot.com
2. Add new monitor:
   - **Type**: HTTP(s)
   - **URL**: `https://your-indexer-url.railway.app/health`
   - **Interval**: 5 minutes
3. Add alert contacts (email/Slack)

---

## Step 7: Final Verification

### 7.1 Complete Testing Checklist

- [ ] Indexer starts without errors
- [ ] WebSocket connection established to Base
- [ ] HandleClaimed event indexed successfully
- [ ] ProfileMinted event indexed successfully
- [ ] TipSent event indexed successfully
- [ ] BadgeMinted event indexed successfully
- [ ] Data appears in Supabase tables
- [ ] Reputation scores calculated correctly
- [ ] Indexer reconnects after connection drop
- [ ] Logs are being written
- [ ] Health check endpoint responds

### 7.2 Performance Testing

```bash
# Send multiple test transactions
for i in {1..5}; do
  forge script script/TestClaim.s.sol \
    --rpc-url $BASE_TESTNET_RPC_URL \
    --broadcast \
    --sig "run(string)" "testuser$i"
  sleep 5
done

# Check Supabase - should see 5 new profiles
```

### 7.3 Error Recovery Testing

```bash
# Stop indexer (Ctrl+C)
# Send a transaction
# Restart indexer
# Verify it catches up and processes the missed event
```

---

## 🎉 Sprint 2A Complete!

If all steps passed, you've successfully:

- ✅ Deployed database schema to Supabase
- ✅ Deployed smart contracts to Base Sepolia
- ✅ Configured indexer with correct addresses
- ✅ Tested indexer with real transactions
- ✅ Verified data is being indexed correctly
- ✅ Deployed indexer to production (optional)
- ✅ Set up monitoring

---

## 📊 Success Metrics

| Metric              | Target      | Status |
| ------------------- | ----------- | ------ |
| Database setup      | Complete    | ✅     |
| Contracts deployed  | 4 contracts | ✅     |
| Indexer running     | No errors   | ✅     |
| Events processed    | >0          | ✅     |
| Data in Supabase    | Verified    | ✅     |
| Production deployed | Optional    | 🟡     |

---

## 🚀 Ready for Sprint 2B!

With Sprint 2A complete, you can now proceed to:

- **Sprint 2B**: Build Relayer/Paymaster service
- **Sprint 2C**: Build REST API

The indexer is now running and populating the database with real-time blockchain data!

---

## 🐛 Troubleshooting

### Issue: "Cannot find contract addresses"

**Solution**: Make sure you've deployed contracts and updated .env with addresses

### Issue: "Supabase connection failed"

**Solution**: Check SUPABASE_URL and SUPABASE_SERVICE_KEY are correct

### Issue: "WebSocket connection error"

**Solution**: Check BASE_WS_URL is `wss://sepolia.base.org` (not http)

### Issue: "Events not being caught"

**Solution**:

1. Verify contracts are deployed to correct network
2. Check contract addresses in .env match deployed addresses
3. Ensure transactions are confirming on-chain

### Issue: "Database insert errors"

**Solution**:

1. Verify schema was deployed correctly
2. Check RLS policies allow service_role inserts
3. Confirm SUPABASE_SERVICE_KEY (not anon key) is being used

---

## 📞 Support

- Check logs: `indexer/combined.log` and `indexer/error.log`
- View Supabase logs: Dashboard > Logs
- View deployment logs: Railway/Render dashboard

---

**Last Updated**: October 8, 2025  
**Version**: 1.0  
**Status**: Ready for deployment
