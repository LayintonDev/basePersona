# Gasless Transaction Setup Guide

## Quick Start

### 1. Configure Paymaster (Frontend)

The Paymaster bundler URL is already configured in `.env.local`:

```bash
NEXT_PUBLIC_PAYMASTER_BUNDLER_URL=https://api.developer.coinbase.com/rpc/v1/base-sepolia/F7OLKAQBwnoKjAbpbLbQnQx8eyQQfCqF
```

✅ **No additional setup needed** for Coinbase Smart Wallet users!

### 2. Start Relayer Service (Fallback for EOA wallets)

```bash
# Navigate to relayer directory
cd relayer

# Install dependencies (if not already done)
npm install

# Make sure .env is configured
# Required variables:
# - RELAYER_PRIVATE_KEY (wallet with ETH)
# - HANDLE_REGISTRY_ADDRESS
# - RPC_URL

# Start relayer service
npm run dev
```

Expected output:

```
🚀 BasePersona Relayer Service
📡 Listening on port 3001
💰 Relayer wallet: 0x...
💵 Balance: 0.5 ETH
✅ Ready to process gasless transactions
```

### 3. Start Frontend

```bash
# Navigate to frontend
cd basepersona

# Start Next.js dev server
npm run dev
```

Expected output:

```
▲ Next.js 15.x.x
- Local: http://localhost:3000
✓ Ready in 2.5s
```

### 4. Test Gasless Claims

#### Test with Coinbase Smart Wallet (Paymaster)

1. Open http://localhost:3000
2. Connect Coinbase Smart Wallet
3. Navigate to onboarding
4. Claim a Basename
5. **Expected**:
   - Badge shows "Paymaster"
   - No gas prompt
   - Transaction goes through instantly

#### Test with MetaMask (Relayer)

1. Open http://localhost:3000
2. Connect MetaMask
3. Navigate to onboarding
4. Claim a Basename
5. **Expected**:
   - Badge shows "Relayer"
   - Signature prompt (NOT transaction)
   - Success message from relayer

## Verification Checklist

- [ ] Frontend running on port 3000
- [ ] API running on port 3000 (different terminal)
- [ ] Relayer running on port 3001
- [ ] Indexer running (for profile queries)
- [ ] Relayer wallet has ETH (check logs)
- [ ] Paymaster URL in .env.local
- [ ] All contract addresses in .env.local

## How It Works

### Smart Wallet Flow (Paymaster)

```
User → Sign Transaction → Paymaster Bundler → Base Chain
     (no gas)           (Coinbase sponsors)
```

### EOA Wallet Flow (Relayer)

```
User → Sign Message → Relayer Backend → Base Chain
     (EIP-191)       (Relayer pays gas)
```

## Monitoring

### Check Relayer Status

```bash
curl http://localhost:3001/v1/relayer/status
```

Response:

```json
{
  "balance": "0.5 ETH",
  "estimatedGasPerClaim": "0.001 ETH",
  "remainingClaims": 500,
  "status": "healthy"
}
```

### Check Relayer Logs

```bash
# Real-time logs
cd relayer
tail -f combined.log

# Error logs only
tail -f error.log
```

## Troubleshooting

### "Relayer connection failed"

**Solution**: Ensure relayer is running on port 3001

```bash
cd relayer
npm run dev
```

### "Insufficient relayer balance"

**Solution**: Fund relayer wallet with Base Sepolia ETH

1. Get relayer address from logs
2. Visit https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
3. Send test ETH to relayer address

### "Rate limit exceeded"

**Cause**: User attempted >3 claims in 24 hours
**Solution**: Wait or adjust rate limits in `relayer/src/middleware/rateLimit.ts`

### Paymaster not working

**Check**:

1. Verify API key is valid
2. Ensure using Coinbase Smart Wallet (not regular Coinbase Wallet)
3. Check network is Base Sepolia (84532)
4. Review browser console for errors

## Architecture Files

Created/Modified files:

- ✅ `basepersona/lib/services/gaslessService.ts` - Core gasless logic
- ✅ `basepersona/lib/hooks/useGaslessClaimHandle.ts` - React hook
- ✅ `basepersona/components/basename/ClaimBasename.tsx` - UI updated
- ✅ `basepersona/wagmi.config.ts` - Paymaster configured
- ✅ `basepersona/.env.local` - Paymaster URL added
- ✅ `GASLESS_ARCHITECTURE.md` - Full documentation
- ✅ `GASLESS_SETUP.md` - This setup guide

## Next Steps

1. **Deploy relayer** to production server (AWS, Railway, Render, etc.)
2. **Monitor gas costs** and refill relayer wallet as needed
3. **Test on Base mainnet** when ready to launch
4. **Add analytics** to track Paymaster vs Relayer usage
5. **Implement reputation-based** free claims for power users

## Support

For issues, check:

- Frontend console: Developer Tools → Console
- Relayer logs: `relayer/combined.log`
- Network tab: Check API calls to `/v1/relayer/claim`
- Basescan: Verify transactions on https://sepolia.basescan.org/
