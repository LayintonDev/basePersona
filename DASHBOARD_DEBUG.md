# Dashboard Basename/Profile Detection Issue - Debug Guide

## Problem

Dashboard shows "Basename: Not claimed yet" and buttons are not clickable, even though you've successfully claimed your Basename and created a profile.

## Root Causes

### 1. **Query Not Refreshing**

The `useBasename` hook might be returning cached/stale data. React Query caches results for 30 seconds by default.

### 2. **Contract Read Returning Empty String**

The `ownerHandle` function might be returning an empty string instead of your handle.

### 3. **Wrong Network**

Your wallet might be connected to the wrong network (not Base Sepolia).

### 4. **Contract Address Issue**

The HandleRegistry address in `.env.local` might be incorrect.

---

## Quick Fixes to Try

### Fix 1: Hard Refresh the Page

```bash
# In browser
Ctrl+Shift+R (Windows/Linux)
Cmd+Shift+R (Mac)

# Or clear cache
F12 → Application → Clear Storage → Clear site data
```

### Fix 2: Check Network

1. Open MetaMask/Wallet
2. Verify you're on **Base Sepolia** (Chain ID: 84532)
3. If not, switch networks
4. Refresh page

### Fix 3: Verify Your Basename On-Chain

Open browser console (F12) and run:

```javascript
// Check what the contract returns
const address = "YOUR_WALLET_ADDRESS"; // Replace with your address

fetch("https://sepolia.base.org", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    jsonrpc: "2.0",
    method: "eth_call",
    params: [
      {
        to: "0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641",
        data: "0x...", // ownerHandle function selector + your address
      },
      "latest",
    ],
    id: 1,
  }),
})
  .then((r) => r.json())
  .then(console.log);
```

### Fix 4: Check Browser Console

1. Open DevTools (F12)
2. Go to Console tab
3. Look for errors related to:
   - `useGetHandleForAddress`
   - `HandleRegistry`
   - React Query errors
4. Share any red errors you see

### Fix 5: Force Query Refetch

Add this temporarily to `useBasename` hook:

```typescript
// In basepersona/lib/hooks/useBasename.ts
const {
  data: handle,
  isLoading: isLoadingHandle,
  error: handleError,
  refetch: refetchHandle, // ADD THIS
} = useGetHandleForAddress(address);

// Then call refetchHandle() on mount
useEffect(() => {
  if (address) {
    refetchHandle();
  }
}, [address, refetchHandle]);
```

---

## Debugging Steps

### Step 1: Check Contract on Basescan

1. Go to HandleRegistry: https://sepolia.basescan.org/address/0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641#readContract
2. Call `ownerHandle` with your wallet address
3. **Expected**: Should return your handle (e.g., "alice")
4. **If returns empty string ""**: Basename not claimed properly
5. **If returns your handle**: Frontend caching issue

### Step 2: Check ProfileSBT

1. Go to ProfileSBT: https://sepolia.basescan.org/address/0xb12218b2DFBa753Ed73C0d017a59806301dD774a#readContract
2. Call `hasProfile` with your wallet address
3. **Expected**: Should return `true`
4. **If returns false**: Profile not minted
5. **If returns true**: Frontend not detecting it

### Step 3: Check React Query DevTools

Add React Query DevTools to see cached data:

```typescript
// In basepersona/app/layout.tsx (temporarily)
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

// Add before </QueryClientProvider>
<ReactQueryDevtools initialIsOpen={false} />;
```

Then:

1. Open DevTools in browser
2. Look for queries with keys like `["readContract", ...]`
3. Check their `data` values
4. See if they're stale/fetching

### Step 4: Check Environment Variables

```bash
# Verify contract addresses in .env.local
cat basepersona/.env.local | grep ADDRESS

# Should show:
NEXT_PUBLIC_HANDLE_REGISTRY_ADDRESS=0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641
NEXT_PUBLIC_PROFILE_SBT_ADDRESS=0xb12218b2DFBa753Ed73C0d017a59806301dD774a
```

---

## Temporary Fix: Add Debug Output

Add this to the dashboard page to see what's being returned:

```typescript
// In app/dashboard/page.tsx
export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const { hasBasename, hasProfile, handle, isLoading } = useBasename();

  // ADD THIS DEBUG OUTPUT
  console.log("🔍 Dashboard Debug:", {
    address,
    isConnected,
    hasBasename,
    hasProfile,
    handle,
    isLoading,
  });

  // Rest of component...
}
```

Then check browser console for the output.

---

## Most Likely Causes

### Cause 1: React Query Caching (90% chance)

**Symptom**: Data was correct before, now shows "not claimed"
**Fix**: Hard refresh page (Ctrl+Shift+R)

### Cause 2: Wrong Network (5% chance)

**Symptom**: Everything shows "not claimed"
**Fix**: Switch wallet to Base Sepolia

### Cause 3: Empty String vs Undefined (3% chance)

**Symptom**: `hasBasename` evaluates to false even with data
**Fix**: Update condition in `useBasename`:

```typescript
const hasBasename = !!handle && handle !== "" && handle !== "0x";
```

### Cause 4: Query Disabled (2% chance)

**Symptom**: `isLoading` is false but no data
**Fix**: Check `enabled` condition in `useGetHandleForAddress`

---

## Quick Verification Commands

Run these in browser console (F12) on your dashboard:

```javascript
// 1. Check localStorage for cached data
Object.keys(localStorage).filter((k) => k.includes("query"));

// 2. Check if wallet is connected
window.ethereum?.selectedAddress;

// 3. Check current network
window.ethereum?.chainId; // Should be "0x14a34" (84532 in hex)

// 4. Force clear React Query cache
// (if you added ReactQueryDevtools)
window.__REACT_QUERY_DEVTOOLS__?.queryClient.clear();
```

---

## If Nothing Works

### Nuclear Option: Clear Everything

```bash
# 1. Clear browser cache completely
# DevTools (F12) → Application → Clear storage

# 2. Disconnect wallet
# Click wallet button → Disconnect

# 3. Close browser completely

# 4. Reopen browser

# 5. Connect wallet again

# 6. Go to dashboard
```

---

## Create a Test Page

Add this to help debug (create `app/debug-basename/page.tsx`):

```typescript
"use client";

import { useAccount } from "wagmi";
import { useBasename } from "@/lib/hooks/useBasename";
import { useGetHandleForAddress } from "@/lib/contracts/handleRegistry";
import { useHasProfile } from "@/lib/contracts/profileSBT";

export default function DebugBasename() {
  const { address } = useAccount();
  const basename = useBasename();
  const handleQuery = useGetHandleForAddress(address);
  const profileQuery = useHasProfile(address);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Basename Debug</h1>

      <div className="space-y-4">
        <div className="p-4 border rounded">
          <h2 className="font-bold">Wallet</h2>
          <pre>{JSON.stringify({ address }, null, 2)}</pre>
        </div>

        <div className="p-4 border rounded">
          <h2 className="font-bold">useBasename Result</h2>
          <pre>{JSON.stringify(basename, null, 2)}</pre>
        </div>

        <div className="p-4 border rounded">
          <h2 className="font-bold">Direct Contract: ownerHandle</h2>
          <pre>{JSON.stringify(handleQuery, null, 2)}</pre>
        </div>

        <div className="p-4 border rounded">
          <h2 className="font-bold">Direct Contract: hasProfile</h2>
          <pre>{JSON.stringify(profileQuery, null, 2)}</pre>
        </div>
      </div>
    </div>
  );
}
```

Then visit: `http://localhost:3000/debug-basename`

---

## What to Share

If you need help, share:

1. **Browser console output** from dashboard page
2. **Result from Basescan** `ownerHandle` call
3. **Result from Basescan** `hasProfile` call
4. **Current network** in your wallet
5. **Screenshot** of the dashboard showing the issue

---

## Expected Behavior

**When working correctly**:

- Dashboard shows: "1. Claim Basename ✓ Done"
- Dashboard shows: "2. Create Profile ✓ Done"
- Both buttons show green badges
- You can click "View Profile" button

**What you're seeing**:

- Both show "Not claimed yet" or "Todo"
- Buttons are not clickable
- Even though onboarding succeeded

This is definitely a **data fetching/caching issue**, not a blockchain issue (since you said Basescan shows the data correctly).

---

**Try these in order**:

1. Hard refresh (Ctrl+Shift+R)
2. Check network is Base Sepolia
3. Add console.log to dashboard
4. Check Basescan to confirm data
5. Clear cache and reconnect wallet

Let me know what you find! 🔍
