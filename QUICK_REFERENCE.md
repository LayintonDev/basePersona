# BasePersona - Quick Reference Card

## 🔗 Contract Addresses (Base Sepolia)

```
HandleRegistry:     0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641
ProfileSBT:         0xb12218b2DFBa753Ed73C0d017a59806301dD774a
TipVault:           0xA2C11663B2D66D7E76B9A88bc176f480C4E62643
ReputationManager:  0x901879Feac349C7D787803320C0F0FBde8A5e80C
```

## 🌐 Network Info

```
Network:     Base Sepolia
Chain ID:    84532
RPC URL:     https://sepolia.base.org
Explorer:    https://sepolia.basescan.org
Block:       32516840 (deployed)
```

## 📝 Common Commands

### Check Handle Availability

```bash
cast call 0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641 \
  "isHandleAvailable(string)(bool)" "yourname" \
  --rpc-url https://sepolia.base.org
```

### Claim a Handle

```bash
cast send 0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641 \
  "claimHandle(string,string)" "yourname" "QmMetadataCID" \
  --rpc-url https://sepolia.base.org \
  --private-key $PRIVATE_KEY
```

### Get User's Handle

```bash
cast call 0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641 \
  "ownerHandle(address)(string)" 0xYourAddress \
  --rpc-url https://sepolia.base.org
```

### Send a Tip

```bash
cast send 0xA2C11663B2D66D7E76B9A88bc176f480C4E62643 \
  "sendTip(address)" 0xReceiverAddress \
  --value 0.001ether \
  --rpc-url https://sepolia.base.org \
  --private-key $PRIVATE_KEY
```

### Check Wallet Balance

```bash
cast balance 0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B \
  --rpc-url https://sepolia.base.org
```

## 🚀 Start Services

### Indexer (Sprint 2A)

```bash
cd indexer
cp .env.example .env
# Add Supabase credentials
npm install
npm run dev
```

### Relayer (Sprint 2B)

```bash
cd relayer
cp .env.example .env
# Add relayer private key
npm install
npm run dev
```

## 🔍 Block Explorer Links

**HandleRegistry**: https://sepolia.basescan.org/address/0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641

**ProfileSBT**: https://sepolia.basescan.org/address/0xb12218b2DFBa753Ed73C0d017a59806301dD774a

**TipVault**: https://sepolia.basescan.org/address/0xA2C11663B2D66D7E76B9A88bc176f480C4E62643

**ReputationManager**: https://sepolia.basescan.org/address/0x901879Feac349C7D787803320C0F0FBde8A5e80C

## ✅ Deployment Status

- **Date**: October 18, 2025
- **Status**: ✅ LIVE on Base Sepolia
- **Cost**: 0.00397 ETH (~$0.80)
- **Gas Used**: 3,972,710

## 📦 Copy for .env Files

```bash
# For indexer/.env
BASE_RPC_URL=https://sepolia.base.org
CHAIN_ID=84532
HANDLE_REGISTRY_ADDRESS=0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641
PROFILE_SBT_ADDRESS=0xb12218b2DFBa753Ed73C0d017a59806301dD774a
TIP_VAULT_ADDRESS=0xA2C11663B2D66D7E76B9A88bc176f480C4E62643
REPUTATION_MANAGER_ADDRESS=0x901879Feac349C7D787803320C0F0FBde8A5e80C

# For relayer/.env
BASE_RPC_URL=https://sepolia.base.org
HANDLE_REGISTRY_ADDRESS=0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641
RELAYER_PRIVATE_KEY=your_private_key_here
```

---

**Need help?** Check `DEPLOYMENT_COMPLETE.md` for full documentation.
