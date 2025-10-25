# 🧪 Gasless Transaction Testing Guide

## Issue Found & Fixed

**Problem**: Relayer was timing out with Base Sepolia RPC
**Solution**: Updated RPC URL to faster endpoint: `https://base-sepolia-rpc.publicnode.com`

## Step-by-Step Testing Instructions

### Prerequisites Check

Before testing, ensure you have:

- ✅ Relayer wallet funded with Base Sepolia ETH (check logs for address)
- ✅ Coinbase Smart Wallet (for Paymaster test)
- ✅ MetaMask installed (for Relayer test)
- ✅ All services ready to start

---

## 🚀 Step 1: Start All Services

### Terminal 1: API Server

```bash
cd /home/layintondeveloper/Desktop/basePersona/api
npm start
```

**Expected**: `Server listening on port 3000`

### Terminal 2: Indexer

```bash
cd /home/layintondeveloper/Desktop/basePersona/indexer
npm start
```

**Expected**: `Indexer started, polling every 30s`

### Terminal 3: Relayer (FIXED!)

```bash
cd /home/layintondeveloper/Desktop/basePersona/relayer

# Stop if already running (Ctrl+C)
# Then start fresh
npm run dev
```

**Expected Success Output**:

```
🚀 Starting BasePersona Relayer...
Initializing transaction service...
TransactionService initialized {
  "relayerAddress": "0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B",
  "handleRegistryAddress": "0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641",
  "network": "Base Sepolia"
}
Starting gas monitor {
  "address": "0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B",
  "balance": "X.XX ETH"
}
✅ Relayer service listening on port 3001
```

**If you see errors**:

- ❌ "request timeout" → RPC issue (already fixed!)
- ❌ "insufficient balance" → Need to fund relayer wallet
- ❌ "invalid private key" → Check RELAYER_PRIVATE_KEY in .env

### Terminal 4: Frontend

```bash
cd /home/layintondeveloper/Desktop/basePersona/basepersona
npm run dev
```

**Expected**: `▲ Next.js ready on http://localhost:3000`

---

## 🔍 Step 2: Verify Relayer Status

In a new terminal:

```bash
curl http://localhost:3001/v1/relayer/status
```

**Expected Response**:

```json
{
  "balance": "0.5 ETH",
  "estimatedGasPerClaim": "0.001 ETH",
  "remainingClaims": 500,
  "status": "healthy",
  "relayerAddress": "0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B"
}
```

**If relayer balance is 0**:

1. Note the `relayerAddress` from above
2. Visit: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
3. Send test ETH to relayer address
4. Wait 30 seconds, check status again

---

## 🧪 Test Case 1: Coinbase Smart Wallet (Paymaster)

### Setup

1. Install Coinbase Wallet app or use web wallet
2. Create/import a Smart Wallet
3. Make sure you're on Base Sepolia network

### Test Steps

**A. Connect Wallet**

1. Open http://localhost:3000
2. Click "Connect Wallet" button
3. Select "Coinbase Wallet"
4. Approve connection

**Expected**:

- ✅ Wallet connected
- ✅ Address shown in header

**B. Navigate to Onboarding**

1. Click "Get Started" or navigate to `/onboarding`
2. Should see "Claim Your Basename" section

**Expected**:

- ✅ Green badge showing "Paymaster" with ⚡ icon
- ✅ Handle input field visible
- ✅ Text says "completely gasless"

**C. Check Handle Availability**

1. Enter a handle (e.g., "alice", "testuser", "yourname")
2. Click "Check" button

**Expected**:

- ✅ Green alert: "alice.base.eth is available!"
  OR
- ❌ Red alert: "alice.base.eth is already taken"

**If taken, try another handle**

**D. Claim Basename**

1. With available handle, click "Claim Basename (Free)"
2. Observe what happens

**Expected (Paymaster Flow)**:

- ✅ Coinbase Wallet opens
- ✅ Transaction preview shown (NO GAS AMOUNT!)
- ✅ "Sponsored by Coinbase" text visible
- ✅ Click "Confirm"

**What to Watch**:

- Button shows "Claiming..." with spinner
- Toast notification: "Transaction submitted via Paymaster (gasless)..."
- Wait 5-10 seconds for confirmation

**E. Verify Success**
**Expected**:

- ✅ Success screen appears
- ✅ Shows: "Basename Claimed!"
- ✅ Text: "via Paymaster"
- ✅ Your handle displayed: "yourhandle.base.eth"
- ✅ "View transaction on Basescan →" link

**F. Verify on Blockchain**

1. Click "View transaction on Basescan" link
2. Should open: `https://sepolia.basescan.org/tx/0x...`

**Expected**:

- ✅ Transaction status: Success ✅
- ✅ From: Your wallet address
- ✅ To: HandleRegistry (0xDb3b8D5...)
- ✅ Function: claimHandle
- ✅ Gas paid by: Bundler/Paymaster (not your wallet!)

---

## 🧪 Test Case 2: MetaMask (Relayer Fallback)

### Setup

1. Install MetaMask extension
2. Add Base Sepolia network if not already added:
   - Network Name: Base Sepolia
   - RPC URL: https://sepolia.base.org
   - Chain ID: 84532
   - Currency: ETH
   - Explorer: https://sepolia.basescan.org

### Test Steps

**A. Disconnect Previous Wallet**

1. If still connected to Coinbase, disconnect
2. Refresh page or click wallet icon → Disconnect

**B. Connect MetaMask**

1. Click "Connect Wallet"
2. Select "MetaMask"
3. Approve connection
4. **Important**: Your MetaMask wallet can be empty (0 ETH)

**Expected**:

- ✅ MetaMask connected
- ✅ Address shown in header

**C. Navigate to Onboarding**

1. Go to `/onboarding` page
2. Should see "Claim Your Basename" section

**Expected**:

- ✅ Green badge showing "Relayer" with ⚡ icon (NOT "Paymaster")
- ✅ Handle input field visible

**D. Check Handle Availability**

1. Enter a different handle (not the one you claimed with Smart Wallet)
2. Click "Check" button

**Expected**:

- ✅ Green alert if available

**E. Claim Basename**

1. Click "Claim Basename (Free)"
2. Observe what happens

**Expected (Relayer Flow - DIFFERENT!)**:

- ✅ MetaMask opens with **SIGNATURE REQUEST** (not transaction!)
- ✅ Message shows:
  ```
  Claim Basename: yourhandle
  Metadata CID:
  Timestamp: 1730...
  Nonce: uuid...
  ```
- ✅ Click "Sign" (FREE - no gas!)

**What to Watch**:

- Button shows "Claiming..." with spinner
- Toast: "Claim submitted via Relayer (gasless)!"
- Wait 5-10 seconds

**F. Check Relayer Logs**
Switch to Terminal 3 (relayer), you should see:

```
info: Processing claim request {
  "userAddress": "0xYourMetaMaskAddress",
  "handle": "yourhandle",
  "ip": "::1"
}
info: Claim transaction successful {
  "txHash": "0x123...",
  "handle": "yourhandle"
}
```

**G. Verify Success**
**Expected**:

- ✅ Success screen appears
- ✅ Text: "via Relayer" (not "via Paymaster")
- ✅ Your handle displayed
- ✅ Basescan link visible

**H. Verify on Blockchain**

1. Click Basescan link

**Expected**:

- ✅ Transaction status: Success
- ✅ From: **Relayer Address** (0x596BB27...)
- ✅ To: HandleRegistry (0xDb3b8D5...)
- ✅ Function: claimHandle
- ✅ Gas paid by: **Relayer wallet** (not your wallet!)

---

## 🎯 Success Criteria

### Paymaster Test ✅

- [ ] Badge shows "Paymaster"
- [ ] User signs transaction (no gas prompt)
- [ ] Transaction succeeds
- [ ] Success message says "via Paymaster"
- [ ] Basescan shows gas paid by bundler

### Relayer Test ✅

- [ ] Badge shows "Relayer"
- [ ] User signs message (not transaction)
- [ ] Transaction submitted by relayer
- [ ] Success message says "via Relayer"
- [ ] Basescan shows gas paid by relayer wallet
- [ ] Relayer logs show successful claim

### Both Tests ✅

- [ ] User paid $0 in gas
- [ ] Handle successfully claimed
- [ ] Can view transaction on Basescan
- [ ] Profile creation flow works after
- [ ] No errors in browser console
- [ ] No errors in relayer logs

---

## 🐛 Troubleshooting

### Relayer Issues

**"Connection refused" or "Relayer not responding"**

```bash
# Check if relayer is running
curl http://localhost:3001/v1/relayer/status

# If not running, start it:
cd relayer
npm run dev
```

**"Insufficient relayer balance"**

```bash
# Get relayer address from logs or:
grep RELAYER_PRIVATE_KEY relayer/.env | cut -d'=' -f2

# Fund at: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
```

**"Invalid signature"**

- Check browser console for errors
- Verify MetaMask is on Base Sepolia (Chain ID: 84532)
- Try disconnecting and reconnecting wallet

**"Rate limit exceeded"**

- User tried >3 claims in 24 hours
- Wait or adjust in `relayer/src/middleware/rateLimit.ts`

### Paymaster Issues

**"Transaction failed" with Smart Wallet**

- Verify API key is correct in `.env.local`
- Check NEXT_PUBLIC_PAYMASTER_BUNDLER_URL is set
- Ensure using Coinbase Smart Wallet (not regular wallet)

**Badge shows "Relayer" instead of "Paymaster"**

- Wallet might not be detected as Smart Wallet
- Try disconnecting and reconnecting
- Check browser console for errors

### Frontend Issues

**"Handle already claimed"**

- That handle is taken, try another one
- Check on Basescan if you already own it

**Button does nothing**

- Open browser console (F12) for errors
- Check if relayer is running
- Verify all services are up

**No badge visible**

- Wallet might not be connected yet
- Refresh page after connecting
- Check `useGaslessClaimHandle` hook for errors

---

## 📊 What to Monitor

### During Testing

**Browser Console** (F12):

- Should see: API calls, state updates
- Should NOT see: Errors, failed requests

**Relayer Logs** (Terminal 3):

```bash
# Watch live
cd relayer
tail -f combined.log
```

Look for:

- ✅ "Processing claim request"
- ✅ "Claim transaction successful"
- ❌ "Claim request failed" (investigate)

**Network Tab** (Browser DevTools):

- Check `/v1/relayer/claim` call (for Relayer method)
- Should return 200 with txHash

---

## 🎬 Next Steps After Testing

If tests pass:

1. ✅ Test profile creation flow (next step after Basename)
2. ✅ Test rate limiting (try 4th claim)
3. ✅ Test error handling (disconnect relayer mid-claim)
4. ✅ Deploy relayer to production server

If tests fail:

1. Check all error messages
2. Review logs in `relayer/combined.log`
3. Verify all environment variables
4. Check contract addresses are correct

---

## 💡 Pro Tips

1. **Use Different Handles**: Each test needs a unique handle
2. **Keep Relayer Running**: Don't stop it between tests
3. **Watch Logs**: Terminal 3 shows what's happening
4. **Browser DevTools**: F12 for detailed debugging
5. **Basescan**: Always verify transactions on-chain

---

## 📝 Test Results Template

```
## Test Results - [Date]

### Paymaster Test (Coinbase Smart Wallet)
- Badge displayed: [ ] Yes [ ] No
- Transaction method: [ ] No gas [ ] With gas
- Result: [ ] Success [ ] Failed
- Time taken: ___ seconds
- Error (if any): ___

### Relayer Test (MetaMask)
- Badge displayed: [ ] Yes [ ] No
- Signature method: [ ] Message [ ] Transaction
- Result: [ ] Success [ ] Failed
- Time taken: ___ seconds
- Relayer logs: [ ] Success [ ] Error
- Error (if any): ___

### Overall
- Both methods working: [ ] Yes [ ] No
- Gas cost to users: $0 (both methods)
- Documentation helpful: [ ] Yes [ ] No
- Ready for production: [ ] Yes [ ] No

Notes:
___
```

---

**Ready to test!** Start with Step 1 above. 🚀
