# Phase 4: Developer SDK & Integration

**Duration**: 2 days (October 25-26, 2025)  
**Team**: Full team (collaborative)  
**Status**: ⚪ Not Started  
**Prerequisites**: Phases 2 & 3 complete

---

## Objectives

Create a production-ready TypeScript SDK that enables third-party developers to easily integrate BasePersona identity and reputation features into their dApps.

---

## SDK Architecture

### Package Structure

```
sdk/
├── src/
│   ├── index.ts              # Main entry point
│   ├── client.ts             # BasePersona client class
│   ├── contracts/
│   │   ├── handleRegistry.ts
│   │   ├── profileSBT.ts
│   │   ├── tipVault.ts
│   │   └── reputationManager.ts
│   ├── api/
│   │   ├── profiles.ts
│   │   ├── feed.ts
│   │   └── badges.ts
│   ├── hooks/                # React hooks
│   │   ├── usePersona.ts
│   │   ├── useReputation.ts
│   │   ├── useFeed.ts
│   │   └── useTip.ts
│   ├── types/
│   │   └── index.ts
│   └── utils/
│       ├── constants.ts
│       └── helpers.ts
├── examples/
│   ├── next-js-integration/
│   ├── vanilla-js/
│   └── react-integration/
├── tests/
│   └── client.test.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## Core Client Implementation

### Setup Package

```bash
cd sdk
npm init -y
npm install ethers wagmi viem
npm install -D typescript @types/node vitest
npx tsc --init
```

### package.json

```json
{
  "name": "@basepersona/sdk",
  "version": "0.1.0",
  "description": "Official SDK for BasePersona identity and reputation protocol",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "test": "vitest",
    "prepublishOnly": "npm run build"
  },
  "keywords": ["base", "web3", "identity", "reputation", "basename"],
  "author": "BasePersona Team",
  "license": "MIT",
  "peerDependencies": {
    "ethers": "^6.0.0",
    "wagmi": "^2.0.0",
    "viem": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "vitest": "^1.0.0"
  }
}
```

---

## Types Definition

### types/index.ts

```typescript
export interface Profile {
  address: string;
  handle: string;
  basename?: string;
  metadata_cid: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
  reputation: Reputation;
  badges: Badge[];
}

export interface Reputation {
  address: string;
  score: number;
  rank?: number;
  tips_sent: number;
  tips_received: number;
  badges_count: number;
  last_activity?: string;
  last_updated: string;
}

export interface Badge {
  id: number;
  address: string;
  badge_type: string;
  badge_token_id?: string;
  tx_hash: string;
  issued_at: string;
}

export interface FeedItem {
  type: "tip" | "badge" | "profile_created";
  data: any;
  timestamp: string;
}

export interface ClaimHandleParams {
  handle: string;
  metadataCID: string;
  signature: string;
  timestamp: number;
  nonce: string;
}

export interface TipParams {
  to: string;
  amount: string;
  memo?: string;
}

export interface SDKConfig {
  apiBaseUrl?: string;
  relayerUrl?: string;
  chainId?: number;
  rpcUrl?: string;
  contracts?: {
    handleRegistry?: string;
    profileSBT?: string;
    tipVault?: string;
    reputationManager?: string;
  };
}
```

---

## Main Client Class

### client.ts

```typescript
import { ethers } from "ethers";
import type {
  Profile,
  Reputation,
  Badge,
  FeedItem,
  ClaimHandleParams,
  TipParams,
  SDKConfig,
} from "./types";

export class BasePersonaClient {
  private apiBaseUrl: string;
  private relayerUrl: string;
  private provider?: ethers.Provider;
  private contracts: {
    handleRegistry?: ethers.Contract;
    profileSBT?: ethers.Contract;
    tipVault?: ethers.Contract;
    reputationManager?: ethers.Contract;
  };

  constructor(config: SDKConfig = {}) {
    this.apiBaseUrl = config.apiBaseUrl || "https://api.basepersona.xyz";
    this.relayerUrl = config.relayerUrl || "https://relayer.basepersona.xyz";
    this.contracts = {};

    if (config.rpcUrl) {
      this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    }

    // Initialize contracts if addresses provided
    if (config.contracts && this.provider) {
      this.initializeContracts(config.contracts);
    }
  }

  private initializeContracts(addresses: SDKConfig["contracts"]) {
    // Contract ABIs (simplified for SDK)
    const handleRegistryABI = [
      "function claimHandle(string handle, string metadataCID) external",
      "function resolveHandle(string handle) external view returns (address)",
      "function ownerHandle(address user) external view returns (string)",
    ];

    const tipVaultABI = [
      "function tip(address to, string memo) external payable",
      "function getTipsReceived(address user) external view returns (uint256)",
    ];

    if (addresses.handleRegistry) {
      this.contracts.handleRegistry = new ethers.Contract(
        addresses.handleRegistry,
        handleRegistryABI,
        this.provider
      );
    }

    if (addresses.tipVault) {
      this.contracts.tipVault = new ethers.Contract(
        addresses.tipVault,
        tipVaultABI,
        this.provider
      );
    }
  }

  /**
   * Get profile by handle
   */
  async getProfile(handle: string): Promise<Profile | null> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/v1/profile/${handle}`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
  }

  /**
   * Get profile by address
   */
  async getProfileByAddress(address: string): Promise<Profile | null> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/v1/profile/address/${address}`
      );
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error("Error fetching profile:", error);
      return null;
    }
  }

  /**
   * Resolve handle to address (onchain call)
   */
  async resolveHandle(handle: string): Promise<string | null> {
    if (!this.contracts.handleRegistry) {
      throw new Error("HandleRegistry contract not initialized");
    }
    try {
      const address = await this.contracts.handleRegistry.resolveHandle(handle);
      return address !== ethers.ZeroAddress ? address : null;
    } catch (error) {
      console.error("Error resolving handle:", error);
      return null;
    }
  }

  /**
   * Claim handle via relayer (gasless)
   */
  async claimHandle(
    params: ClaimHandleParams
  ): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      const response = await fetch(`${this.relayerUrl}/v1/relayer/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      const data = await response.json();
      return data;
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Get badges for address
   */
  async getBadges(address: string): Promise<Badge[]> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/v1/badges/${address}`);
      if (!response.ok) return [];
      const data = await response.json();
      return data.badges || [];
    } catch (error) {
      console.error("Error fetching badges:", error);
      return [];
    }
  }

  /**
   * Get activity feed
   */
  async getFeed(
    limit = 20,
    cursor?: string
  ): Promise<{ feed: FeedItem[]; hasMore: boolean }> {
    try {
      const url = new URL(`${this.apiBaseUrl}/v1/feed`);
      url.searchParams.set("limit", limit.toString());
      if (cursor) url.searchParams.set("cursor", cursor);

      const response = await fetch(url.toString());
      if (!response.ok) return { feed: [], hasMore: false };

      return await response.json();
    } catch (error) {
      console.error("Error fetching feed:", error);
      return { feed: [], hasMore: false };
    }
  }

  /**
   * Get reputation leaderboard
   */
  async getLeaderboard(limit = 10): Promise<Reputation[]> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/v1/reputation/leaderboard?limit=${limit}`
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.leaderboard || [];
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      return [];
    }
  }

  /**
   * Search profiles
   */
  async searchProfiles(query: string): Promise<Profile[]> {
    try {
      const response = await fetch(
        `${this.apiBaseUrl}/v1/search?q=${encodeURIComponent(query)}`
      );
      if (!response.ok) return [];
      const data = await response.json();
      return data.results || [];
    } catch (error) {
      console.error("Error searching profiles:", error);
      return [];
    }
  }

  /**
   * Helper: Generate claim attestation message
   */
  static generateClaimAttestation(handle: string, metadataCID: string) {
    const timestamp = Math.floor(Date.now() / 1000);
    const nonce = crypto.randomUUID();

    const message = JSON.stringify({
      action: "CLAIM_HANDLE",
      handle,
      metadataCID,
      timestamp,
      nonce,
    });

    return { message, timestamp, nonce };
  }
}
```

---

## React Hooks

### hooks/usePersona.ts

```typescript
import { useState, useEffect } from "react";
import { BasePersonaClient } from "../client";
import type { Profile } from "../types";

export function usePersona(handle: string, client: BasePersonaClient) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!handle) {
      setLoading(false);
      return;
    }

    let mounted = true;

    async function fetchProfile() {
      try {
        setLoading(true);
        const data = await client.getProfile(handle);
        if (mounted) {
          setProfile(data);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err as Error);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, [handle, client]);

  return { profile, loading, error };
}
```

### hooks/useReputation.ts

```typescript
import { useState, useEffect } from "react";
import { BasePersonaClient } from "../client";
import type { Reputation } from "../types";

export function useReputation(address: string, client: BasePersonaClient) {
  const [reputation, setReputation] = useState<Reputation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) {
      setLoading(false);
      return;
    }

    async function fetchReputation() {
      const profile = await client.getProfileByAddress(address);
      if (profile) {
        setReputation(profile.reputation);
      }
      setLoading(false);
    }

    fetchReputation();
  }, [address, client]);

  return { reputation, loading };
}
```

### hooks/useFeed.ts

```typescript
import { useState, useEffect } from "react";
import { BasePersonaClient } from "../client";
import type { FeedItem } from "../types";

export function useFeed(client: BasePersonaClient, limit = 20) {
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    async function fetchFeed() {
      const data = await client.getFeed(limit);
      setFeed(data.feed);
      setHasMore(data.hasMore);
      setLoading(false);
    }

    fetchFeed();
  }, [client, limit]);

  const loadMore = async () => {
    if (!hasMore) return;
    const lastItem = feed[feed.length - 1];
    const data = await client.getFeed(limit, lastItem.timestamp);
    setFeed([...feed, ...data.feed]);
    setHasMore(data.hasMore);
  };

  return { feed, loading, hasMore, loadMore };
}
```

---

## Main Export

### index.ts

```typescript
export { BasePersonaClient } from "./client";
export { usePersona } from "./hooks/usePersona";
export { useReputation } from "./hooks/useReputation";
export { useFeed } from "./hooks/useFeed";

export type {
  Profile,
  Reputation,
  Badge,
  FeedItem,
  ClaimHandleParams,
  TipParams,
  SDKConfig,
} from "./types";
```

---

## Documentation

### README.md

````markdown
# BasePersona SDK

Official TypeScript SDK for integrating BasePersona identity and reputation features into your dApp.

## Installation

```bash
npm install @basepersona/sdk
# or
yarn add @basepersona/sdk
```
````

## Quick Start

### Initialize Client

```typescript
import { BasePersonaClient } from "@basepersona/sdk";

const client = new BasePersonaClient({
  apiBaseUrl: "https://api.basepersona.xyz",
  relayerUrl: "https://relayer.basepersona.xyz",
  chainId: 84532, // Base Sepolia
  rpcUrl: "https://sepolia.base.org",
  contracts: {
    handleRegistry: "0x...",
    tipVault: "0x...",
  },
});
```

### Get Profile

```typescript
const profile = await client.getProfile("layinton");
console.log(profile.reputation.score);
```

### React Hooks

```typescript
import { usePersona } from "@basepersona/sdk";

function ProfileComponent({ handle }) {
  const { profile, loading, error } = usePersona(handle, client);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <h1>{profile.handle}</h1>
      <p>Reputation: {profile.reputation.score}</p>
    </div>
  );
}
```

### Claim Handle (Gasless)

```typescript
import { ethers } from "ethers";

// Generate attestation
const { message, timestamp, nonce } =
  BasePersonaClient.generateClaimAttestation("myhandle", "ipfs://...");

// Sign with user's wallet
const signer = await provider.getSigner();
const signature = await signer.signMessage(message);

// Submit via relayer
const result = await client.claimHandle({
  handle: "myhandle",
  metadataCID: "ipfs://...",
  signature,
  timestamp,
  nonce,
});
```

## API Reference

### BasePersonaClient

#### Methods

- `getProfile(handle: string): Promise<Profile | null>`
- `getProfileByAddress(address: string): Promise<Profile | null>`
- `resolveHandle(handle: string): Promise<string | null>`
- `claimHandle(params: ClaimHandleParams): Promise<Result>`
- `getBadges(address: string): Promise<Badge[]>`
- `getFeed(limit?: number, cursor?: string): Promise<FeedResult>`
- `getLeaderboard(limit?: number): Promise<Reputation[]>`
- `searchProfiles(query: string): Promise<Profile[]>`

### React Hooks

- `usePersona(handle, client)` - Fetch and watch profile
- `useReputation(address, client)` - Fetch reputation data
- `useFeed(client, limit)` - Fetch activity feed

## Examples

See `/examples` directory for:

- Next.js integration
- Vanilla JavaScript usage
- React integration

## License

MIT

````

---

## Examples

### examples/next-js-integration/page.tsx

```typescript
'use client';

import { useState } from 'react';
import { BasePersonaClient, usePersona } from '@basepersona/sdk';

const client = new BasePersonaClient({
  apiBaseUrl: process.env.NEXT_PUBLIC_API_URL,
});

export default function ExamplePage() {
  const [handle, setHandle] = useState('layinton');
  const { profile, loading } = usePersona(handle, client);

  if (loading) return <div>Loading...</div>;
  if (!profile) return <div>Profile not found</div>;

  return (
    <div>
      <h1>{profile.handle}</h1>
      <p>Reputation Score: {profile.reputation.score}</p>
      <div>
        <h2>Badges:</h2>
        {profile.badges.map(badge => (
          <span key={badge.id}>{badge.badge_type}</span>
        ))}
      </div>
    </div>
  );
}
````

---

## Testing

### tests/client.test.ts

```typescript
import { describe, it, expect } from "vitest";
import { BasePersonaClient } from "../src/client";

describe("BasePersonaClient", () => {
  const client = new BasePersonaClient({
    apiBaseUrl: "https://api.basepersona.xyz",
  });

  it("should fetch profile by handle", async () => {
    const profile = await client.getProfile("testhandle");
    expect(profile).toBeDefined();
    if (profile) {
      expect(profile.handle).toBe("testhandle");
    }
  });

  it("should return null for non-existent profile", async () => {
    const profile = await client.getProfile("nonexistent12345");
    expect(profile).toBeNull();
  });

  it("should generate valid claim attestation", () => {
    const result = BasePersonaClient.generateClaimAttestation(
      "test",
      "ipfs://..."
    );
    expect(result.message).toContain("CLAIM_HANDLE");
    expect(result.timestamp).toBeGreaterThan(0);
    expect(result.nonce).toBeDefined();
  });
});
```

---

## Deliverables Checklist

- [ ] BasePersonaClient class with all methods
- [ ] Type definitions for all data structures
- [ ] React hooks (usePersona, useReputation, useFeed)
- [ ] Comprehensive README with examples
- [ ] Example integrations (Next.js, React, Vanilla JS)
- [ ] Unit tests for core functionality
- [ ] TypeScript declarations (.d.ts files)
- [ ] NPM package configured
- [ ] API documentation (JSDoc comments)
- [ ] Error handling throughout
- [ ] Published to NPM (test version)

---

## Publishing to NPM

```bash
# Build package
npm run build

# Test locally
npm link

# In another project
npm link @basepersona/sdk

# Publish (after testing)
npm login
npm publish --access public
```

---

## Integration Examples for Partners

### Use Case 1: Marketplace (Show Seller Reputation)

```typescript
// In a marketplace dApp
const sellerProfile = await client.getProfileByAddress(sellerAddress);
if (sellerProfile) {
  // Show reputation badge
  displayReputationBadge(sellerProfile.reputation.score);
}
```

### Use Case 2: Social dApp (Display User Profiles)

```typescript
// In a social feed
const { feed } = await client.getFeed(50);
feed.forEach((item) => {
  if (item.type === "tip") {
    showTipNotification(item.data);
  }
});
```

### Use Case 3: DAO (Verify Member Reputation)

```typescript
// Check if member has minimum reputation
const profile = await client.getProfileByAddress(memberAddress);
if (profile && profile.reputation.score >= 50) {
  grantVotingPower();
}
```

---

## Handoff to Phase 5

**Requirements:**

- [ ] SDK published to NPM
- [ ] Documentation hosted (via GitHub Pages or docs site)
- [ ] Integration examples tested
- [ ] Demo video showing SDK usage

---

**Phase Owner**: Full Team (Collaborative)  
**Last Updated**: October 8, 2025
