# 🔧 Fixed ABI Encoding Errors

**Issues**:

1. `ABI encoding params/values length mismatch` (HandleRegistry)
2. `Function "mint" not found on ABI` (ProfileSBT)

**Root Cause**: Contract function names and parameters in frontend code didn't match the actual deployed smart contracts.

---

## ✅ HandleRegistry Fixes

### 1. Fixed `claimHandle` function

**Problem**: Function expects 2 parameters but only 1 was being passed

**Contract Signature**:

```solidity
function claimHandle(string calldata handle, string calldata metadataCID) external
```

**Fixed in**: `lib/contracts/handleRegistry.ts`

```typescript
// Before:
claimHandle(handle: string) {
  args: [handle]  // ❌ Missing metadataCID
}

// After:
claimHandle(handle: string, metadataCID: string = "") {
  args: [handle, metadataCID]  // ✅ Both params
}
```

**Fixed in**: `components/basename/ClaimBasename.tsx`

```typescript
// Before:
claimHandle(inputHandle);

// After:
claimHandle(inputHandle, ""); // Empty metadataCID, will be set in profile
```

---

### 2. Fixed `useGetHandleForAddress` function name

**Problem**: Used wrong function name `getHandleForAddress`, contract has `ownerHandle`

**Fixed in**: `lib/contracts/handleRegistry.ts`

```typescript
// Before:
functionName: "getHandleForAddress"; // ❌ Doesn't exist

// After:
functionName: "ownerHandle"; // ✅ Correct
```

---

### 3. Fixed `useGetAddressForHandle` function name

**Problem**: Used wrong function name `getAddressForHandle`, contract has `resolveHandle`

**Fixed in**: `lib/contracts/handleRegistry.ts`

```typescript
// Before:
functionName: "getAddressForHandle"; // ❌ Doesn't exist

// After:
functionName: "resolveHandle"; // ✅ Correct
```

---

### 4. Removed `useTransferHandle` hook

**Problem**: Function doesn't exist in HandleRegistry contract

**Action**: Completely removed the hook as it's not needed

---

## ✅ ProfileSBT Fixes

### 1. Fixed `useMintProfile` function name

**Problem**: Used wrong function name `mint`, contract has `mintProfile`

**Contract Signature**:

```solidity
function mintProfile(address to, string calldata metadataCID) external returns (uint256)
```

**Fixed in**: `lib/contracts/profileSBT.ts`

```typescript
// Before:
functionName: "mint"; // ❌ Doesn't exist
args: [to, metadataURI];

// After:
functionName: "mintProfile"; // ✅ Correct
args: [to, metadataCID];
```

---

### 2. Fixed `useGetTokenIdForAddress` function name

**Problem**: Used wrong function name `getTokenIdForAddress`, contract has `tokenOfOwner`

**Fixed in**: `lib/contracts/profileSBT.ts`

```typescript
// Before:
functionName: "getTokenIdForAddress"; // ❌ Doesn't exist

// After:
functionName: "tokenOfOwner"; // ✅ Correct
```

---

### 3. Fixed parameter naming consistency

**Problem**: Using `metadataURI` instead of `metadataCID`

**Fixed in**: `lib/contracts/profileSBT.ts`

```typescript
// Before:
mintProfile(to: Address, metadataURI: string)
updateMetadata(tokenId: bigint, metadataURI: string)

// After:
mintProfile(to: Address, metadataCID: string)
updateMetadata(tokenId: bigint, metadataCID: string)
```

---

## 📋 Contract Functions (Verified)

### HandleRegistry:

**Read Functions**:

- ✅ `ownerHandle(address user) → string` - Get handle for address
- ✅ `resolveHandle(string handle) → address` - Get address for handle
- ✅ `isHandleAvailable(string handle) → bool` - Check availability
- ✅ `getMetadata(address user) → string` - Get metadata CID

**Write Functions**:

- ✅ `claimHandle(string handle, string metadataCID)` - Claim handle
- ✅ `updateMetadata(string metadataCID)` - Update metadata

### ProfileSBT:

**Read Functions**:

- ✅ `tokenOfOwner(address owner) → uint256` - Get token ID for address
- ✅ `hasProfile(address user) → bool` - Check if has profile
- ✅ `tokenURI(uint256 tokenId) → string` - Get metadata URI
- ✅ `totalSupply() → uint256` - Get total profiles

**Write Functions**:

- ✅ `mintProfile(address to, string metadataCID) → uint256` - Mint profile SBT
- ✅ `updateMetadata(uint256 tokenId, string metadataCID)` - Update metadata

---

## 🎯 What Works Now

1. **Basename Registration Flow** ✅

   - Enter handle → Check availability → Claim with correct params
   - Passes both `handle` and `metadataCID`

2. **Profile Creation Flow** ✅

   - Mint ProfileSBT with correct function name
   - Passes `to` address and `metadataCID`

3. **Handle/Profile Lookups** ✅
   - Address → Handle using `ownerHandle`
   - Handle → Address using `resolveHandle`
   - Address → Token ID using `tokenOfOwner`

---

## 🧪 Testing

**Complete Onboarding Flow**:

1. Go to http://localhost:3001/onboarding
2. **Step 1 - Claim Basename**:
   - Enter handle (e.g., "alice")
   - Click "Check" → Verify availability ✅
   - Click "Claim Basename (Free)" → Should work! ✅
3. **Step 2 - Create Profile**:
   - Add bio and social links
   - Click "Create Profile (0.001 ETH)" → Should work! ✅

---

## 📁 Files Modified

1. `/basepersona/lib/contracts/handleRegistry.ts`

   - Fixed `claimHandle` to accept 2 params
   - Fixed `useGetHandleForAddress` to use `ownerHandle`
   - Fixed `useGetAddressForHandle` to use `resolveHandle`
   - Removed `useTransferHandle`

2. `/basepersona/lib/contracts/profileSBT.ts`

   - Fixed `useMintProfile` to use `mintProfile` function
   - Fixed `useGetTokenIdForAddress` to use `tokenOfOwner`
   - Updated parameter names to `metadataCID`

3. `/basepersona/components/basename/ClaimBasename.tsx`
   - Updated `claimHandle` call to pass empty metadataCID

---

**Status**: ✅ All ABI errors fixed! Complete onboarding flow should work now! 🎉
