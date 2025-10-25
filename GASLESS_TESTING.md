# Gasless Transaction Testing Plan

## Pre-Test Setup

### 1. Start All Services

```bash
# Terminal 1: API Service
cd /home/layintondeveloper/Desktop/basePersona/api
npm start
# Expected: API running on port 3000

# Terminal 2: Relayer Service
cd /home/layintondeveloper/Desktop/basePersona/relayer
npm run dev
# Expected: Relayer running on port 3001
# Expected output: "🚀 BasePersona Relayer Service"
# Expected output: "💰 Relayer wallet: 0x..."
# Expected output: "💵 Balance: X.XX ETH"

# Terminal 3: Frontend
cd /home/layintondeveloper/Desktop/basePersona/basepersona
npm run dev
# Expected: Frontend running on http://localhost:3000

# Terminal 4: Indexer (optional, for profile data)
cd /home/layintondeveloper/Desktop/basePersona/indexer
npm start
```

### 2. Verify Relayer Status

```bash
curl http://localhost:3001/v1/relayer/status
```

Expected response:

```json
{
  "balance": "X.XX ETH",
  "estimatedGasPerClaim": "0.001 ETH",
  "remainingClaims": XXX,
  "status": "healthy"
}
```

⚠️ **IMPORTANT**: If balance < 0.01 ETH, fund relayer wallet:

1. Get address from relayer startup logs
2. Visit: https://www.coinbase.com/faucets/base-ethereum-sepolia-faucet
3. Send test ETH to relayer address

## Test Case 1: Coinbase Smart Wallet (Paymaster)

### Setup

- Browser: Chrome/Brave (Coinbase Wallet extension installed)
- Wallet: Coinbase Smart Wallet
- Network: Base Sepolia (84532)

### Test Steps

1. **Connect Wallet**

   - Navigate to http://localhost:3000
   - Click "Connect Wallet"
   - Select "Coinbase Wallet"
   - Approve connection

   ✅ **Expected**: Wallet connects successfully

2. **Check Gasless Badge**

   - Navigate to onboarding page
   - Locate ClaimBasename component
   - Look for badge in top-right corner

   ✅ **Expected**: Green badge shows "Paymaster" with ⚡ icon

3. **Enter Handle**

   - Type a unique handle (e.g., "testuser123")
   - Click "Check" button

   ✅ **Expected**: Green checkmark "testuser123.base.eth is available!"

4. **Claim Basename**

   - Click "Claim Basename (Free)" button
   - Observe wallet prompt

   ✅ **Expected**:

   - Transaction approval prompt (NOT signature)
   - NO gas fee shown (or very minimal)
   - Button shows "Claiming..." with spinner

5. **Transaction Confirmation**

   - Approve transaction in wallet
   - Wait for confirmation

   ✅ **Expected**:

   - Success card appears
   - Shows "testuser123.base.eth"
   - Shows "via Paymaster" text
   - "View transaction on Basescan →" link appears
   - Button: "Continue to Profile Creation"

6. **Verify on Basescan**

   - Click Basescan link
   - Review transaction details

   ✅ **Expected**:

   - Transaction shows as successful
   - To: HandleRegistry (0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641)
   - Function: claimHandle(string,string)
   - Gas paid by: Paymaster/Bundler (not user address)

### Browser Console Checks

Open Developer Tools → Console:

✅ **Expected logs**:

```
Detected wallet type: paymaster
Transaction submitted via Paymaster (gasless)...
```

❌ **Should NOT see**:

```
Relayer connection failed
Invalid signature
Rate limit exceeded
```

## Test Case 2: MetaMask (Relayer Service)

### Setup

- Browser: Chrome/Brave (MetaMask extension installed)
- Wallet: MetaMask
- Network: Base Sepolia (84532)
- Account: Funded with 0 ETH (to prove it's gasless)

### Test Steps

1. **Connect Wallet**

   - Navigate to http://localhost:3000
   - Click "Connect Wallet"
   - Select "MetaMask"
   - Approve connection

   ✅ **Expected**: Wallet connects successfully

2. **Check Gasless Badge**

   - Navigate to onboarding page
   - Locate ClaimBasename component
   - Look for badge in top-right corner

   ✅ **Expected**: Green badge shows "Relayer" with ⚡ icon

3. **Enter Handle**

   - Type a unique handle (e.g., "mmuser456")
   - Click "Check" button

   ✅ **Expected**: Green checkmark "mmuser456.base.eth is available!"

4. **Claim Basename**

   - Click "Claim Basename (Free)" button
   - Observe MetaMask prompt

   ✅ **Expected**:

   - **Signature request** (NOT transaction)
   - Message shows: "Claim Basename: mmuser456"
   - Button shows "Confirming..." with spinner

5. **Sign Message**

   - Click "Sign" in MetaMask
   - Wait for relayer to process

   ✅ **Expected**:

   - Success card appears quickly
   - Shows "mmuser456.base.eth"
   - Shows "via Relayer" text
   - "View transaction on Basescan →" link appears

6. **Verify Relayer Logs**

   - Switch to Terminal 2 (relayer)
   - Review latest logs

   ✅ **Expected logs**:

   ```
   [info]: Processing claim request
   [info]: Signature validated for 0x...
   [info]: Executing claim transaction
   [info]: Claim transaction successful
   ```

7. **Verify on Basescan**

   - Click Basescan link
   - Review transaction details

   ✅ **Expected**:

   - Transaction shows as successful
   - From: Relayer wallet address (not user address!)
   - To: HandleRegistry (0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641)
   - Function: claimHandle(string,string)
   - Gas paid by: Relayer wallet

### Browser Console Checks

Open Developer Tools → Console:

✅ **Expected logs**:

```
Detected wallet type: relayer
Signing message for relayer
Claim submitted via Relayer (gasless)!
```

### Relayer API Verification

```bash
# Check relayer processed the claim
curl http://localhost:3001/v1/relayer/status
```

✅ **Expected**: `remainingClaims` decreased by 1

## Test Case 3: Rate Limiting

### Setup

- Same MetaMask wallet from Test Case 2
- Already claimed 1 Basename

### Test Steps

1. **Attempt 2nd Claim**

   - Try to claim "mmuser457"
   - Sign message

   ✅ **Expected**: Success (2/3 claims used)

2. **Attempt 3rd Claim**

   - Try to claim "mmuser458"
   - Sign message

   ✅ **Expected**: Success (3/3 claims used)

3. **Attempt 4th Claim**

   - Try to claim "mmuser459"
   - Sign message

   ✅ **Expected**:

   - Error: "Rate limit exceeded"
   - Toast: Red error message
   - Relayer logs show rate limit hit

4. **Verify Rate Limit Reset** (Optional - takes 24h)

   - Wait 24 hours
   - Attempt another claim

   ✅ **Expected**: Success (rate limit reset)

## Test Case 4: Error Handling

### 4A: Invalid Handle

1. Enter handle: "ab" (too short)
2. Click "Check"

✅ **Expected**: "Handle must be at least 3 characters"

### 4B: Special Characters

1. Enter handle: "test@user"
2. Watch input field

✅ **Expected**: Special chars auto-removed, shows "testuser"

### 4C: Already Taken Handle

1. Enter handle from Test Case 1/2
2. Click "Check"

✅ **Expected**: Red X "testuser123.base.eth is already taken"

### 4D: Relayer Offline

1. Stop relayer service (Ctrl+C in Terminal 2)
2. Connect MetaMask
3. Try to claim handle

✅ **Expected**:

- Error: "Relayer connection failed"
- Frontend shows error toast
- Graceful error message

### 4E: Relayer Out of Gas

1. Drain relayer wallet (send all ETH away)
2. Try to claim with MetaMask

✅ **Expected**:

- Relayer logs: "Insufficient balance"
- Frontend shows error toast

## Test Case 5: Wallet Switching

### Test Steps

1. **Start with Coinbase Smart Wallet**

   - Connect and see "Paymaster" badge

2. **Disconnect Wallet**

   - Click disconnect

3. **Connect MetaMask**
   - Badge changes to "Relayer"

✅ **Expected**: Badge updates automatically

## Browser Compatibility Testing

Test on multiple browsers:

- [ ] Chrome + Coinbase Wallet → Paymaster
- [ ] Chrome + MetaMask → Relayer
- [ ] Brave + Coinbase Wallet → Paymaster
- [ ] Brave + MetaMask → Relayer
- [ ] Firefox + MetaMask → Relayer

## Performance Testing

### Measure Times

**Paymaster (Coinbase)**:

- Time to sign: **\_** seconds
- Time to confirm: **\_** seconds
- Total: **\_** seconds

**Relayer (MetaMask)**:

- Time to sign: **\_** seconds
- Time to confirm: **\_** seconds
- Total: **\_** seconds

✅ **Expected**: Both < 30 seconds

## Success Criteria

### Must Pass ✅

- [ ] Coinbase Smart Wallet uses Paymaster (no gas from user)
- [ ] MetaMask uses Relayer (signature, not transaction)
- [ ] Both methods result in successful on-chain claim
- [ ] Badge correctly shows "Paymaster" or "Relayer"
- [ ] Rate limiting works (3 claims/24h)
- [ ] Basescan links work
- [ ] Error messages are clear and helpful

### Should Pass 🟡

- [ ] Transaction confirms in < 30 seconds
- [ ] UI is responsive during transaction
- [ ] Relayer logs all operations
- [ ] Console has no errors

### Nice to Have 🔵

- [ ] Analytics tracking (Paymaster vs Relayer usage)
- [ ] Gas cost monitoring
- [ ] Automatic relayer wallet top-up alerts

## Known Issues / Limitations

1. **Rate Limits**: 3 claims per address per 24 hours (adjustable)
2. **Relayer Costs**: ~$0.10-0.50 per claim (needs periodic refill)
3. **Paymaster Limits**: Subject to Coinbase's sponsorship rules
4. **Network**: Currently Base Sepolia only (not mainnet)

## Troubleshooting Guide

| Issue                       | Check               | Fix                         |
| --------------------------- | ------------------- | --------------------------- |
| Badge shows "unknown"       | Wallet connected?   | Reconnect wallet            |
| "Relayer connection failed" | Terminal 2 running? | `cd relayer && npm run dev` |
| "Insufficient balance"      | Relayer wallet ETH  | Fund from faucet            |
| Signature fails             | Wrong network?      | Switch to Base Sepolia      |
| Paymaster not working       | API key valid?      | Check .env.local            |

## Post-Test Cleanup

1. **Document Results**

   - Screenshot successful claims
   - Save Basescan transaction links
   - Note any errors encountered

2. **Check Costs**

   ```bash
   curl http://localhost:3001/v1/relayer/status
   ```

   - Record remaining balance
   - Calculate cost per claim

3. **Review Logs**

   ```bash
   cd relayer
   tail -n 100 combined.log > test-results.log
   ```

4. **Refill Relayer** (if needed)
   - If balance < 0.05 ETH
   - Get more test ETH from faucet

## Next Steps After Testing

- [ ] Deploy relayer to production
- [ ] Update NEXT_PUBLIC_RELAYER_URL to production URL
- [ ] Set up monitoring/alerting for relayer
- [ ] Configure auto-scaling if needed
- [ ] Test on Base mainnet
- [ ] Add analytics dashboard
