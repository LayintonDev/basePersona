# Testing the Tipping Feature

## Prerequisites

1. Wallet connected (MetaMask, Coinbase Wallet, etc.)
2. Connected to Base Sepolia testnet
3. Frontend running: `npm run dev` in `/basepersona`
4. Relayer running: `npm run dev` in `/relayer`

## Test Scenario 1: Tip Another User

### Step 1: Visit a Profile

```
http://localhost:3000/profile/layinton
```

### Step 2: Click "Send Tip" Button

- Located in the top right of the profile card
- Only visible if you're NOT viewing your own profile

### Step 3: Fill Out the Form

- **Amount:** `0.01` (ETH)
- **Message:** `Great content! Keep it up 🎉`
- Notice the gasless badge appears

### Step 4: Submit

- Click "Send Tip"
- Sign the transaction in your wallet
- Wait for confirmation

### Expected Result

✅ Success toast appears:

```
🎉 Tip sent via [Coinbase Paymaster/Relayer Service]!
0.01 ETH sent to layinton
View on Basescan →
```

## Test Scenario 2: Test with 0 ETH Wallet

### Step 1: Create Fresh Wallet

- Use MetaMask to create a new account
- **DO NOT** send any ETH to it
- Switch to Base Sepolia network

### Step 2: Claim a Basename (Gasless)

- This should work with 0 ETH

### Step 3: Try Tipping

- Even with 0 ETH, tipping should work!
- The relayer will execute the transaction for you

### Expected Result

✅ Tip sent successfully even with 0 ETH balance!

## Troubleshooting

### Issue: "Send Tip" button not showing

**Solution:** Make sure you're viewing someone else's profile, not your own

### Issue: "Wallet not connected" error

**Solution:** Connect your wallet using the navbar button

### Issue: Transaction fails

**Solutions:**

1. Check that relayer is running: `http://localhost:3001/health`
2. Verify amount is between 0.0001 and 1.0 ETH
3. Check message is not empty and under 280 characters
4. Ensure recipient address is valid

### Issue: "Failed to send tip" error

**Solutions:**

1. Check relayer logs for errors
2. Verify TIP_VAULT_ADDRESS in relayer `.env`
3. Ensure relayer wallet has enough ETH
4. Check Base Sepolia RPC is responding

## Component Locations

### Frontend Components:

- **TipDialog:** `/basepersona/components/tip/TipDialog.tsx`
- **ProfileHeader:** `/basepersona/components/profile/ProfileHeader.tsx`
- **useGaslessSendTip hook:** `/basepersona/lib/hooks/useGaslessSendTip.ts`
- **TipVault contract:** `/basepersona/lib/contracts/tipVault.ts`

### Backend:

- **Relayer route:** `/relayer/src/routes/sendTip.ts`
- **Transaction service:** `/relayer/src/services/transactionService.ts`

## API Endpoint

### Relayer Send Tip Endpoint

```
POST http://localhost:3001/v1/relayer/send-tip

Body:
{
  "recipient": "0x...",
  "amount": "0.01",
  "message": "Great content!",
  "userAddress": "0x...",
  "signature": "0x...",
  "timestamp": 1234567890
}
```

## Features Implemented

✅ Gasless tipping (no ETH needed for gas)
✅ Smart Wallet detection (Coinbase Paymaster)
✅ EOA fallback (Relayer Service)
✅ Amount validation (0.0001 - 1.0 ETH)
✅ Message validation (1-280 characters)
✅ Real-time status updates
✅ Success toast with transaction link
✅ Error handling with user-friendly messages
✅ Loading states (Signing... / Confirming...)
✅ Form reset after successful tip

## Next Steps

After tipping works, you can:

1. Check the recipient's profile for updated tip count
2. View transaction on Basescan
3. Test reputation system (badges, scores)
4. Implement activity feed to show tip history
