# Gasless Transactions Architecture

## Overview

BasePersona implements a **dual gasless transaction approach** to provide the best user experience across different wallet types:

1. **Coinbase Paymaster** - For Coinbase Smart Wallet users (ERC-4337)
2. **Relayer Service** - Fallback for regular EOA wallets (MetaMask, WalletConnect, etc.)

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User's Wallet                            │
│  ┌──────────────────────┐        ┌──────────────────────┐      │
│  │ Coinbase Smart Wallet│        │  Regular EOA Wallet  │      │
│  │   (ERC-4337)         │        │  (MetaMask, etc.)    │      │
│  └──────────────────────┘        └──────────────────────┘      │
└──────────────┬────────────────────────────┬────────────────────┘
               │                            │
               │ (1) Signs Transaction      │ (2) Signs Message
               │     (no gas needed)        │     (EIP-191)
               │                            │
               ▼                            ▼
    ┌──────────────────────┐    ┌──────────────────────┐
    │  Coinbase Paymaster  │    │   Relayer Service    │
    │   (Bundler RPC)      │    │   (Express Backend)  │
    │                      │    │                      │
    │  - Validates tx      │    │  - Validates sig     │
    │  - Sponsors gas      │    │  - Submits tx        │
    │  - Bundles with     │    │  - Pays gas          │
    │    other ops         │    │  - Rate limiting     │
    └──────────────────────┘    └──────────────────────┘
               │                            │
               └────────────┬───────────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │  Base Sepolia Chain  │
                 │                      │
                 │  Smart Contracts:    │
                 │  - HandleRegistry    │
                 │  - ProfileSBT        │
                 │  - TipVault          │
                 │  - ReputationManager │
                 └──────────────────────┘
```

## Implementation Details

### 1. Automatic Wallet Detection

The system automatically detects wallet type and routes accordingly:

```typescript
// lib/services/gaslessService.ts
export async function isSmartAccount(
  address: Address,
  connector?: Connector
): Promise<boolean> {
  // Check if Coinbase Smart Wallet
  if (isCoinbaseSmartWallet(connector)) return true;

  // Check if address has contract code (contract wallet)
  const code = await ethereum.request({
    method: "eth_getCode",
    params: [address, "latest"],
  });
  return code && code !== "0x" && code.length > 2;
}
```

### 2. Gasless Hook (Smart Routing)

The `useGaslessClaimHandle` hook intelligently routes transactions:

```typescript
// lib/hooks/useGaslessClaimHandle.ts
export function useGaslessClaimHandle() {
  const claimHandle = async (handle: string, metadataCID: string = "") => {
    // Detect wallet type
    const isSmartWallet = await isSmartAccount(address, connector);

    if (isSmartWallet) {
      // Route A: Smart Wallet → Paymaster
      directClaim.claimHandle(handle, metadataCID);
    } else {
      // Route B: EOA → Relayer Service
      const signatureData = await signClaimMessage(
        address,
        handle,
        metadataCID
      );
      const result = await submitClaimToRelayer(signatureData);
    }
  };
}
```

### 3. Paymaster Configuration

Wagmi config is set up to use Coinbase Paymaster for Base Sepolia:

```typescript
// wagmi.config.ts
const paymasterUrl =
  "https://api.developer.coinbase.com/rpc/v1/base-sepolia/YOUR_KEY";

export const config = createConfig({
  connectors: [
    coinbaseWallet({
      appName: "BasePersona",
      preference: "smartWalletOnly", // Force Smart Wallet
    }),
  ],
  transports: {
    [baseSepolia.id]: http(paymasterUrl), // Paymaster bundler
  },
});
```

### 4. Relayer Service (Fallback)

For regular EOA wallets, the relayer service handles gas payments:

**User signs EIP-191 message** (no gas required):

```typescript
const message = `Claim Basename: ${handle}\nMetadata CID: ${metadataCID}\nTimestamp: ${timestamp}\nNonce: ${nonce}`;
const signature = await ethereum.request({
  method: "personal_sign",
  params: [message, address],
});
```

**Frontend submits to relayer**:

```typescript
POST /v1/relayer/claim
{
  "handle": "alice",
  "metadataCID": "",
  "timestamp": 1234567890,
  "nonce": "uuid-v4",
  "signature": "0xabc..."
}
```

**Relayer validates and executes**:

```typescript
// relayer/src/routes/claim.ts
router.post(
  "/claim",
  validateSignature, // Verify EIP-191 signature
  rateLimitMiddleware, // 3 claims/address/24h
  async (req, res) => {
    const result = await txService.claimHandle(
      userAddress,
      handle,
      metadataCID
    );
    res.json({ txHash, status, explorer });
  }
);
```

## User Experience Comparison

| Wallet Type           | Method Used | User Action      | Gas Payment   | Speed |
| --------------------- | ----------- | ---------------- | ------------- | ----- |
| Coinbase Smart Wallet | Paymaster   | Sign transaction | Coinbase pays | Fast  |
| MetaMask (EOA)        | Relayer     | Sign message     | Relayer pays  | Fast  |
| WalletConnect (EOA)   | Relayer     | Sign message     | Relayer pays  | Fast  |
| Other injected        | Relayer     | Sign message     | Relayer pays  | Fast  |

## Security Features

### Paymaster Approach

- ✅ Native ERC-4337 standard
- ✅ Bundler validates all operations
- ✅ Gas sponsorship rules enforced
- ✅ Built into Coinbase infrastructure

### Relayer Approach

- ✅ EIP-191 signature verification
- ✅ Rate limiting (3 claims/address/24h)
- ✅ Nonce prevents replay attacks
- ✅ Timestamp prevents stale requests
- ✅ Separate wallet for gas payments
- ✅ Winston logging for auditing

## Configuration

### Environment Variables

```bash
# Frontend (.env.local)
NEXT_PUBLIC_PAYMASTER_BUNDLER_URL=https://api.developer.coinbase.com/rpc/v1/base-sepolia/YOUR_KEY
NEXT_PUBLIC_RELAYER_URL=http://localhost:3001
NEXT_PUBLIC_ENABLE_GASLESS=true

# Relayer Service (relayer/.env)
RELAYER_PRIVATE_KEY=0x...          # Relayer wallet private key
HANDLE_REGISTRY_ADDRESS=0x...      # HandleRegistry contract
RPC_URL=https://sepolia.base.org   # Base Sepolia RPC
```

### Rate Limiting

The relayer enforces rate limits to prevent abuse:

```typescript
// relayer/src/middleware/rateLimit.ts
const RATE_LIMIT = 3; // 3 claims
const RATE_LIMIT_WINDOW = 24 * 60 * 60; // per 24 hours
```

## Monitoring & Logging

### Relayer Logs

```bash
# Start relayer with logging
cd relayer
npm start

# Logs are written to:
# - combined.log (all logs)
# - error.log (errors only)
# - Console output (development)
```

### Relayer Status Endpoint

```bash
GET /v1/relayer/status

Response:
{
  "balance": "0.5 ETH",
  "estimatedGasPerClaim": "0.001 ETH",
  "remainingClaims": 500,
  "status": "healthy"
}
```

## Testing

### Test with Coinbase Smart Wallet

1. Create Coinbase Smart Wallet at https://www.coinbase.com/wallet
2. Connect to BasePersona
3. Attempt to claim Basename
4. **Expected**: Transaction goes through Paymaster (no gas prompt)

### Test with MetaMask

1. Connect MetaMask to Base Sepolia
2. Connect to BasePersona
3. Attempt to claim Basename
4. **Expected**: Signature prompt (not transaction), claim via relayer

## Troubleshooting

### Paymaster Issues

**Problem**: Transaction fails with "insufficient funds"

- **Solution**: Check paymaster bundler URL is correct
- **Solution**: Verify API key is valid
- **Solution**: Ensure chain ID matches (84532 for Base Sepolia)

### Relayer Issues

**Problem**: "Relayer request failed: 429"

- **Cause**: Rate limit exceeded (3 claims/24h)
- **Solution**: Wait for rate limit window to reset

**Problem**: "Invalid signature"

- **Cause**: Signature doesn't match recovered address
- **Solution**: Ensure message format matches exactly
- **Solution**: Check timestamp is recent (<5 minutes)

**Problem**: "Insufficient relayer balance"

- **Cause**: Relayer wallet out of ETH
- **Solution**: Fund relayer wallet with Base Sepolia ETH

## Cost Analysis

### Paymaster (Smart Wallet)

- **User Cost**: $0 (Coinbase sponsors)
- **Platform Cost**: Sponsored by Coinbase
- **Best for**: Onboarding new users, premium experience

### Relayer (EOA Wallet)

- **User Cost**: $0 (Relayer pays)
- **Platform Cost**: ~$0.10-0.50 per claim (gas fees)
- **Best for**: Users with existing wallets

### Gas Cost Estimation

```typescript
// Typical HandleRegistry.claimHandle gas cost
Estimated Gas: 50,000 - 80,000 units
Gas Price: 0.5-2 Gwei (Base Sepolia)
Cost per Claim: $0.10 - $0.50 USD

// With 1 ETH in relayer wallet:
// At $3000/ETH, 0.0003 ETH per claim
// = ~3,333 claims before refill needed
```

## Future Enhancements

1. **Multi-chain Support**: Extend to Base mainnet
2. **Dynamic Rate Limits**: Adjust based on reputation
3. **Gas Price Monitoring**: Pause relayer if gas too high
4. **Batch Operations**: Bundle multiple relayer transactions
5. **Alternative Paymasters**: Add Pimlico, Alchemy, etc.
6. **Reputation-based Sponsorship**: Free claims for high reputation users

## References

- **ERC-4337**: https://eips.ethereum.org/EIPS/eip-4337
- **EIP-191**: https://eips.ethereum.org/EIPS/eip-191
- **Coinbase Paymaster**: https://docs.cdp.coinbase.com/paymaster/docs/welcome
- **Base Sepolia**: https://sepolia.basescan.org/

## Contact

For issues or questions about gasless transactions:

- Review logs in `relayer/combined.log`
- Check relayer status at `GET /v1/relayer/status`
- Verify contract addresses in `.env.local`
