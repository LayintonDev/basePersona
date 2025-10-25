# �� Contract Functions Reference

Quick reference for all smart contract functions to ensure correct ABI usage.

---

## HandleRegistry Contract

**Address**: `0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641`

### Read Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `ownerHandle` | `address user` | `string` | Get handle for an address |
| `resolveHandle` | `string handle` | `address` | Get address that owns a handle |
| `isHandleAvailable` | `string handle` | `bool` | Check if handle is available |
| `getMetadata` | `address user` | `string` | Get metadata CID for user |

### Write Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `claimHandle` | `string handle, string metadataCID` | `void` | Claim a unique handle |
| `updateMetadata` | `string metadataCID` | `void` | Update caller's metadata |

---

## ProfileSBT Contract

**Address**: `0xb12218b2DFBa753Ed73C0d017a59806301dD774a`

### Read Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `tokenOfOwner` | `address owner` | `uint256` | Get token ID for an address |
| `hasProfile` | `address user` | `bool` | Check if address has a profile |
| `tokenURI` | `uint256 tokenId` | `string` | Get metadata URI for token |
| `totalSupply` | - | `uint256` | Get total number of profiles |
| `balanceOf` | `address owner` | `uint256` | Get balance (0 or 1 for SBT) |
| `ownerOf` | `uint256 tokenId` | `address` | Get owner of token |
| `locked` | `uint256 tokenId` | `bool` | Check if token is locked (always true) |

### Write Functions

| Function | Parameters | Returns | Description |
|----------|-----------|---------|-------------|
| `mintProfile` | `address to, string metadataCID` | `uint256` | Mint new profile SBT |
| `updateMetadata` | `uint256 tokenId, string metadataCID` | `void` | Update token metadata |

### Transfer Functions (Reverted)

⚠️ **These functions will always revert** (Soulbound Token):
- `transferFrom`
- `safeTransferFrom`
- `approve`
- `setApprovalForAll`

---

## TipVault Contract

**Address**: `0xA2C11663B2D66D7E76B9A88bc176f480C4E62643`

*(Functions to be documented when implemented)*

---

## ReputationManager Contract

**Address**: `0x901879Feac349C7D787803320C0F0FBde8A5e80C`

*(Functions to be documented when implemented)*

---

## Common Patterns

### Handle Registration
```typescript
// 1. Check availability
const isAvailable = await isHandleAvailable("alice");

// 2. Claim handle
await claimHandle("alice", ""); // Empty CID initially

// 3. Update metadata later (optional)
await updateMetadata("QmXXXXX");
```

### Profile Creation
```typescript
// 1. Check if already has profile
const hasProfile = await hasProfile(userAddress);

// 2. Mint profile if needed
const tokenId = await mintProfile(userAddress, "QmYYYYY");

// 3. Update metadata later (optional)
await updateMetadata(tokenId, "QmZZZZZ");
```

### Profile Lookup
```typescript
// By address
const handle = await ownerHandle(userAddress);
const tokenId = await tokenOfOwner(userAddress);

// By handle
const ownerAddress = await resolveHandle("alice");
```

---

## Notes

- **metadataCID**: IPFS CID for metadata (currently using base64 data URIs in MVP)
- **Handles**: 3-20 characters, lowercase, alphanumeric + hyphens only
- **ProfileSBT**: Non-transferable (Soulbound), one per address
- **Gas**: HandleRegistry claims are gasless via relayer

---

**Last Updated**: October 22, 2025
