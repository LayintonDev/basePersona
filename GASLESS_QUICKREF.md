# 🚀 Gasless Transaction Quick Reference

## Implementation Summary

### ✅ What's Been Implemented

1. **Dual Gasless System**

   - Coinbase Paymaster for Smart Wallets
   - Relayer Service for EOA wallets

2. **New Files Created**

   ```
   basepersona/lib/services/gaslessService.ts     - Core logic
   basepersona/lib/hooks/useGaslessClaimHandle.ts - React hook
   GASLESS_ARCHITECTURE.md                         - Full docs
   GASLESS_SETUP.md                                - Setup guide
   ```

3. **Modified Files**
   ```
   basepersona/wagmi.config.ts                    - Added paymaster
   basepersona/components/basename/ClaimBasename.tsx - Updated UI
   basepersona/.env.local                          - Added paymaster URL
   ```

### 🎯 How It Works

| Wallet Type           | Method    | User Sees          | Gas Paid By    |
| --------------------- | --------- | ------------------ | -------------- |
| Coinbase Smart Wallet | Paymaster | Transaction prompt | Coinbase       |
| MetaMask / Other EOA  | Relayer   | Signature prompt   | Relayer wallet |

### 🔑 Key Features

**Automatic Detection**

- System detects wallet type on connection
- Routes to appropriate gasless method
- Shows badge indicating method (Paymaster/Relayer)

**Fallback Strategy**

- Primary: Coinbase Paymaster (native ERC-4337)
- Fallback: Relayer service (EIP-191 signatures)
- Seamless UX for all wallet types

**Security**

- Rate limiting: 3 claims/address/24h
- Signature verification (EIP-191)
- Nonce prevents replay attacks
- Timestamp prevents stale requests

### 🛠️ Configuration

**Environment Variables** (`.env.local`):

```bash
NEXT_PUBLIC_PAYMASTER_BUNDLER_URL=https://api.developer.coinbase.com/rpc/v1/base-sepolia/F7OLKAQBwnoKjAbpbLbQnQx8eyQQfCqF
NEXT_PUBLIC_RELAYER_URL=http://localhost:3001
NEXT_PUBLIC_ENABLE_GASLESS=true
```

**Relayer Configuration** (`relayer/.env`):

```bash
RELAYER_PRIVATE_KEY=0x...          # Wallet with ETH
HANDLE_REGISTRY_ADDRESS=0x...      # Contract address
RPC_URL=https://sepolia.base.org   # Base Sepolia
PORT=3001
```

### 📊 Cost Analysis

**Paymaster (Coinbase)**

- User cost: $0
- Platform cost: $0 (sponsored by Coinbase)
- Best for: New users, premium experience

**Relayer (Custom)**

- User cost: $0
- Platform cost: ~$0.10-0.50 per claim
- Best for: Existing wallet users

### 🧪 Testing Commands

**Start All Services**:

```bash
# Terminal 1: API
cd api && npm start

# Terminal 2: Relayer
cd relayer && npm run dev

# Terminal 3: Frontend
cd basepersona && npm run dev

# Terminal 4: Indexer
cd indexer && npm start
```

**Check Relayer Status**:

```bash
curl http://localhost:3001/v1/relayer/status
```

**Test Claim Flow**:

1. Connect wallet at http://localhost:3000
2. Navigate to onboarding
3. Claim Basename
4. Verify badge shows "Paymaster" or "Relayer"
5. Check transaction on Basescan

### 🔍 Monitoring

**Relayer Logs**:

```bash
cd relayer
tail -f combined.log    # All logs
tail -f error.log       # Errors only
```

**Key Endpoints**:

- Frontend: http://localhost:3000
- API: http://localhost:3000/v1
- Relayer: http://localhost:3001/v1/relayer
- Relayer Status: http://localhost:3001/v1/relayer/status

### 🐛 Common Issues

| Issue                       | Cause                 | Solution                    |
| --------------------------- | --------------------- | --------------------------- |
| "Relayer connection failed" | Relayer not running   | `cd relayer && npm run dev` |
| "Insufficient balance"      | Relayer wallet empty  | Fund with Base Sepolia ETH  |
| "Rate limit exceeded"       | >3 claims in 24h      | Wait or adjust rate limits  |
| "Invalid signature"         | Wrong message format  | Check gaslessService.ts     |
| Paymaster not working       | Wrong API key/network | Verify .env.local config    |

### 📁 File Structure

```
basepersona/
├── lib/
│   ├── services/
│   │   └── gaslessService.ts          ← Core logic
│   └── hooks/
│       └── useGaslessClaimHandle.ts   ← React hook
├── components/
│   └── basename/
│       └── ClaimBasename.tsx          ← Updated UI
├── wagmi.config.ts                    ← Paymaster config
└── .env.local                         ← Environment vars

relayer/
├── src/
│   ├── routes/
│   │   └── claim.ts                   ← POST /v1/relayer/claim
│   ├── services/
│   │   └── transactionService.ts      ← Execute txs
│   ├── middleware/
│   │   ├── validateSignature.ts       ← EIP-191 validation
│   │   └── rateLimit.ts               ← Rate limiting
│   └── index.ts                       ← Express server
└── .env                               ← Relayer config
```

### 🎨 UI Indicators

**Badge Colors**:

- 🟢 Green badge: "Paymaster" (Smart Wallet)
- 🟢 Green badge: "Relayer" (EOA Wallet)
- ⚡ Lightning icon: Gasless enabled

**User Flow**:

1. Connect wallet → Badge appears
2. Enter handle → Check availability
3. Click "Claim Basename (Free)" → Method auto-selected
4. Transaction/Signature prompt → User signs
5. Success screen → View on Basescan link

### 📚 Documentation

- `GASLESS_ARCHITECTURE.md` - Full technical details
- `GASLESS_SETUP.md` - Step-by-step setup guide
- `relayer/README.md` - Relayer service docs

### 🚀 Next Steps

1. **Test both wallet types**:

   - Coinbase Smart Wallet (Paymaster)
   - MetaMask (Relayer)

2. **Monitor costs**:

   - Track relayer gas usage
   - Refill wallet as needed

3. **Production deployment**:

   - Deploy relayer to cloud
   - Update NEXT_PUBLIC_RELAYER_URL
   - Configure production RPC URLs

4. **Analytics**:
   - Track Paymaster vs Relayer usage
   - Monitor success rates
   - Measure cost per user

### ⚡ Pro Tips

- **Smart Wallet Priority**: System prefers Paymaster when available
- **Automatic Fallback**: If Paymaster fails, falls back to Relayer
- **Rate Limits**: Adjust in `relayer/src/middleware/rateLimit.ts`
- **Gas Monitoring**: Check `/v1/relayer/status` endpoint regularly
- **Logging**: All relayer actions logged for auditing

---

**Status**: ✅ Fully Implemented & Ready to Test

**Integration Points**:

- ✅ Relayer Service: Running on port 3001
- ✅ Frontend Integration: ClaimBasename component updated
- ✅ Wagmi Config: Paymaster configured
- ✅ Environment Variables: All set

**Test Checklist**:

- [ ] Relayer service running (`npm run dev`)
- [ ] Frontend running (http://localhost:3000)
- [ ] Coinbase Smart Wallet test
- [ ] MetaMask test
- [ ] View transactions on Basescan
- [ ] Check relayer logs for success
