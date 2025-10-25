# Phase 3: Frontend Development

**Duration**: 5 days (October 20-24, 2025)  
**Team**: Frontend Developer(s)  
**Status**: ⚪ Not Started  
**Prerequisites**: Phase 2 complete (Backend APIs ready)

---

## Objectives

Build a beautiful, user-friendly Next.js application with wallet integration, Basename claiming, profile pages, and social features.

---

## Sprint 3A: Wallet & Basename Integration (Days 13-14)

**Dates**: October 20-21, 2025

### Setup & Configuration

#### Install Dependencies

```bash
cd basepersona
npm install wagmi viem @tanstack/react-query
npm install @rainbow-me/rainbowkit
npm install connectkit (alternative to RainbowKit)
npm install ethers # for some utility functions
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input dialog toast
```

#### Configure Wagmi (wagmi.config.ts)

```typescript
import { http, createConfig } from "wagmi";
import { baseSepolia } from "wagmi/chains";
import { injected, walletConnect } from "wagmi/connectors";

export const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    injected(),
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!,
    }),
  ],
  transports: {
    [baseSepolia.id]: http(process.env.NEXT_PUBLIC_BASE_RPC_URL),
  },
});
```

#### Setup OnchainKit (app/providers.tsx)

```typescript
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { OnchainKitProvider } from "@coinbase/onchainkit";
import { base, baseSepolia } from "wagmi/chains";
import { config } from "../wagmi.config";
import "@coinbase/onchainkit/styles.css";

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <OnchainKitProvider
          apiKey={process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY}
          chain={baseSepolia} // or base for mainnet
        >
          {children}
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

#### Update Root Layout (app/layout.tsx)

```typescript
import { Providers } from "./providers";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <nav className="border-b">{/* Navigation component */}</nav>
          {children}
        </Providers>
      </body>
    </html>
  );
}
```

---

### Components to Build

#### 1. WalletConnect Component

**File**: `app/components/WalletConnect.tsx`

````typescript
#### 1. WalletConnect Component

**File**: `app/components/WalletConnect.tsx`

```typescript
'use client';

import {
  ConnectWallet,
  Wallet,
  WalletDropdown,
  WalletDropdownBasename,
  WalletDropdownDisconnect,
} from '@coinbase/onchainkit/wallet';
import {
  Address,
  Avatar,
  Name,
  Identity,
  EthBalance,
} from '@coinbase/onchainkit/identity';

export function WalletConnect() {
  return (
    <Wallet>
      <ConnectWallet>
        <Avatar className="h-6 w-6" />
        <Name />
      </ConnectWallet>
      <WalletDropdown>
        <Identity className="px-4 pt-3 pb-2" hasCopyAddressOnClick>
          <Avatar />
          <Name />
          <Address />
          <EthBalance />
        </Identity>
        <WalletDropdownBasename />
        <WalletDropdownDisconnect />
      </WalletDropdown>
    </Wallet>
  );
}
````

````

---

#### 2. BasenameCheck Hook

**File**: `app/hooks/useBasename.ts`

```typescript
import { useAccount, useReadContract } from "wagmi";
import { useState, useEffect } from "react";

// Base L2 Resolver contract (you'll need the actual address)
const BASE_RESOLVER_ADDRESS = "0x...";

export function useBasename() {
  const { address } = useAccount();
  const [basename, setBasename] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) {
      setLoading(false);
      return;
    }

    // Check if user has a Basename via reverse resolution
    // This is a simplified version - actual implementation depends on Base's contract
    async function checkBasename() {
      try {
        // Call reverse resolver
        // const name = await reverseResolver(address);
        // setBasename(name);

        // For MVP, also check via your HandleRegistry
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/v1/profile/address/${address}`
        );
        if (response.ok) {
          const data = await response.json();
          setBasename(data.basename || data.handle);
        }
      } catch (error) {
        console.error("Error checking basename:", error);
      } finally {
        setLoading(false);
      }
    }

    checkBasename();
  }, [address]);

  return { basename, loading };
}
````

---

#### 3. ClaimHandle Modal

**File**: `app/components/ClaimHandleModal.tsx`

```typescript
"use client";

import { useState } from "react";
import { useAccount, useSignMessage } from "wagmi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: (handle: string) => void;
}

export function ClaimHandleModal({ open, onClose, onSuccess }: Props) {
  const [handle, setHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { toast } = useToast();

  const handleClaim = async () => {
    if (!address || !handle) return;

    // Validate handle
    if (handle.length < 3 || handle.length > 20) {
      toast({
        title: "Invalid handle",
        description: "Handle must be 3-20 characters",
        variant: "destructive",
      });
      return;
    }

    if (!/^[a-zA-Z0-9-]+$/.test(handle)) {
      toast({
        title: "Invalid handle",
        description: "Only alphanumeric and hyphens allowed",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Create attestation message
      const timestamp = Math.floor(Date.now() / 1000);
      const nonce = crypto.randomUUID();
      const metadataCID = "ipfs://placeholder"; // In production, upload metadata first

      const message = JSON.stringify({
        action: "CLAIM_HANDLE",
        handle,
        metadataCID,
        timestamp,
        nonce,
      });

      // Sign message
      const signature = await signMessageAsync({ message });

      // Send to relayer
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_RELAYER_URL}/v1/relayer/claim`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            handle,
            metadataCID,
            timestamp,
            nonce,
            signature,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        toast({
          title: "Success!",
          description: `Handle "${handle}" claimed. Transaction: ${data.txHash}`,
        });
        onSuccess(handle);
        onClose();
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Claim Your Handle</DialogTitle>
          <DialogDescription>
            Choose a unique handle for your BasePersona
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="yourhandle"
            value={handle}
            onChange={(e) => setHandle(e.target.value.toLowerCase())}
            disabled={loading}
          />

          <div className="text-sm text-muted-foreground">
            <ul className="list-disc list-inside">
              <li>3-20 characters</li>
              <li>Only letters, numbers, and hyphens</li>
              <li>Gasless (sponsored by BasePersona)</li>
            </ul>
          </div>

          <Button
            onClick={handleClaim}
            disabled={loading || !handle}
            className="w-full"
          >
            {loading ? "Claiming..." : "Claim Handle"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

---

#### 4. Onboarding Flow Page

**File**: `app/page.tsx`

```typescript
"use client";

import { useAccount } from "wagmi";
import { useState, useEffect } from "react";
import { useBasename } from "./hooks/useBasename";
import { WalletConnect } from "./components/WalletConnect";
import { ClaimHandleModal } from "./components/ClaimHandleModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { address, isConnected } = useAccount();
  const { basename, loading } = useBasename();
  const [showClaimModal, setShowClaimModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // If user has basename/handle, redirect to their profile
    if (basename && !loading) {
      router.push(`/profile/${basename}`);
    }
  }, [basename, loading, router]);

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <h1 className="text-3xl font-bold mb-4">Welcome to BasePersona</h1>
          <p className="text-muted-foreground mb-6">
            Your onchain identity and reputation layer on Base
          </p>
          <WalletConnect />
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading your persona...</p>
      </div>
    );
  }

  if (!basename) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <h1 className="text-2xl font-bold mb-4">Create Your Persona</h1>
          <p className="text-muted-foreground mb-6">
            You don't have a handle yet. Claim one to get started!
          </p>
          <Button onClick={() => setShowClaimModal(true)} className="w-full">
            Claim Handle
          </Button>

          <ClaimHandleModal
            open={showClaimModal}
            onClose={() => setShowClaimModal(false)}
            onSuccess={(handle) => {
              router.push(`/profile/${handle}`);
            }}
          />
        </Card>
      </div>
    );
  }

  return null; // Will redirect in useEffect
}
```

---

### Deliverables Checklist

- [ ] Wagmi configured for Base Sepolia
- [ ] RainbowKit wallet connection working
- [ ] useBasename hook checks for existing handle
- [ ] ClaimHandleModal with signature generation
- [ ] Integration with relayer API
- [ ] Onboarding flow redirects properly
- [ ] Loading states for all async operations
- [ ] Error handling with toast notifications
- [ ] Temporary subname generation (0xabc.basepersona.base)
- [ ] Mobile responsive design

---

## Sprint 3B: Profile Pages (Days 15-16)

**Dates**: October 22-23, 2025

### Profile Page Structure

**File**: `app/profile/[handle]/page.tsx`

```typescript
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProfileCard } from "@/app/components/ProfileCard";
import { ReputationBadge } from "@/app/components/ReputationBadge";
import { ActivityStats } from "@/app/components/ActivityStats";
import { TipButton } from "@/app/components/TipButton";

interface Profile {
  address: string;
  handle: string;
  basename?: string;
  metadata_cid: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  reputation: {
    score: number;
    rank: number;
  };
  badges: Array<{
    badge_type: string;
    issued_at: string;
  }>;
}

export default function ProfilePage() {
  const params = useParams();
  const handle = params.handle as string;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/v1/profile/${handle}`
        );
        if (response.ok) {
          const data = await response.json();
          setProfile(data);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [handle]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Profile not found
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left sidebar */}
        <div className="md:col-span-1">
          <ProfileCard profile={profile} />
        </div>

        {/* Main content */}
        <div className="md:col-span-2 space-y-6">
          <ReputationBadge
            reputation={profile.reputation}
            badges={profile.badges}
          />
          <ActivityStats address={profile.address} />
          <TipButton
            recipientAddress={profile.address}
            recipientHandle={profile.handle}
          />
        </div>
      </div>
    </div>
  );
}
```

---

### Profile Components

#### ProfileCard Component

**File**: `app/components/ProfileCard.tsx`

```typescript
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface Props {
  profile: {
    address: string;
    handle: string;
    basename?: string;
    avatar_url?: string;
    bio?: string;
  };
}

export function ProfileCard({ profile }: Props) {
  const { toast } = useToast();

  const copyAddress = () => {
    navigator.clipboard.writeText(profile.address);
    toast({ title: "Address copied!" });
  };

  const shortAddress = `${profile.address.slice(
    0,
    6
  )}...${profile.address.slice(-4)}`;

  return (
    <Card className="p-6">
      <div className="flex flex-col items-center text-center">
        <Avatar className="w-24 h-24 mb-4">
          <AvatarImage src={profile.avatar_url} />
          <AvatarFallback>{profile.handle[0].toUpperCase()}</AvatarFallback>
        </Avatar>

        <h1 className="text-2xl font-bold">
          {profile.basename || profile.handle}
        </h1>

        <div className="flex items-center gap-2 mt-2">
          <code className="text-sm text-muted-foreground">{shortAddress}</code>
          <Button variant="ghost" size="icon" onClick={copyAddress}>
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" asChild>
            <a
              href={`https://sepolia.basescan.org/address/${profile.address}`}
              target="_blank"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>

        {profile.bio && (
          <p className="mt-4 text-sm text-muted-foreground">{profile.bio}</p>
        )}

        <Button className="w-full mt-6" variant="outline">
          Edit Profile
        </Button>
      </div>
    </Card>
  );
}
```

---

#### ReputationBadge Component

**File**: `app/components/ReputationBadge.tsx`

```typescript
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Award, Star, Gem } from "lucide-react";

interface Props {
  reputation: {
    score: number;
    rank?: number;
  };
  badges: Array<{
    badge_type: string;
    issued_at: string;
  }>;
}

function getTierInfo(score: number) {
  if (score >= 100)
    return { tier: "Diamond", icon: Gem, color: "text-cyan-400" };
  if (score >= 50)
    return { tier: "Gold", icon: Trophy, color: "text-yellow-400" };
  if (score >= 10)
    return { tier: "Silver", icon: Award, color: "text-gray-400" };
  return { tier: "Bronze", icon: Star, color: "text-orange-400" };
}

export function ReputationBadge({ reputation, badges }: Props) {
  const tierInfo = getTierInfo(reputation.score);
  const Icon = tierInfo.icon;

  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold mb-4">Reputation</h2>

      <div className="flex items-center gap-4 mb-6">
        <Icon className={`w-12 h-12 ${tierInfo.color}`} />
        <div>
          <p className="text-2xl font-bold">{reputation.score}</p>
          <p className="text-sm text-muted-foreground">
            {tierInfo.tier} Persona
          </p>
          {reputation.rank && (
            <p className="text-xs text-muted-foreground">
              Rank #{reputation.rank}
            </p>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold mb-2">Badges Earned</h3>
        <div className="flex flex-wrap gap-2">
          {badges.length > 0 ? (
            badges.map((badge, idx) => (
              <Badge key={idx} variant="secondary">
                {badge.badge_type.replace(/_/g, " ")}
              </Badge>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No badges yet</p>
          )}
        </div>
      </div>
    </Card>
  );
}
```

---

### Deliverables Checklist (Sprint 3B)

- [ ] Dynamic profile page route
- [ ] Fetch profile data from API
- [ ] ProfileCard component with avatar
- [ ] ReputationBadge component with tiers
- [ ] ActivityStats component
- [ ] Address copy functionality
- [ ] Link to BaseScan explorer
- [ ] Shareable profile URLs
- [ ] Loading states
- [ ] 404 page for non-existent profiles
- [ ] Edit profile modal (basic)
- [ ] Mobile responsive

---

## Sprint 3C: Social Features & Tipping (Day 17)

**Dates**: October 24, 2025

### Tip Button Component

**File**: `app/components/TipButton.tsx`

```typescript
"use client";

import { useState } from "react";
import { useWriteContract, useAccount } from "wagmi";
import { parseEther } from "viem";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

const TIP_VAULT_ADDRESS = process.env.NEXT_PUBLIC_TIP_VAULT_ADDRESS!;
const TIP_VAULT_ABI = [
  {
    name: "tip",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "to", type: "address" },
      { name: "memo", type: "string" },
    ],
    outputs: [],
  },
];

interface Props {
  recipientAddress: string;
  recipientHandle: string;
}

export function TipButton({ recipientAddress, recipientHandle }: Props) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const { address } = useAccount();
  const { toast } = useToast();
  const { writeContractAsync } = useWriteContract();

  const handleTip = async () => {
    if (!address) return;

    try {
      const tx = await writeContractAsync({
        address: TIP_VAULT_ADDRESS,
        abi: TIP_VAULT_ABI,
        functionName: "tip",
        args: [recipientAddress, memo],
        value: parseEther(amount),
      });

      toast({
        title: "Tip sent!",
        description: `You tipped ${amount} ETH to ${recipientHandle}`,
      });

      setOpen(false);
      setAmount("");
      setMemo("");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)} className="w-full">
        💸 Tip {recipientHandle}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tip {recipientHandle}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Amount (ETH)</label>
              <Input
                type="number"
                step="0.001"
                placeholder="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <div>
              <label className="text-sm font-medium">Memo (optional)</label>
              <Textarea
                placeholder="Great work!"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                maxLength={280}
              />
            </div>

            <Button onClick={handleTip} disabled={!amount} className="w-full">
              Send Tip
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

---

### Activity Feed Page

**File**: `app/feed/page.tsx`

```typescript
"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface FeedItem {
  type: "tip" | "badge";
  data: any;
  timestamp: string;
}

export default function FeedPage() {
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFeed() {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/v1/feed?limit=20`
        );
        const data = await response.json();
        setFeed(data.feed);
      } catch (error) {
        console.error("Error fetching feed:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchFeed();
  }, []);

  if (loading) {
    return <div className="container mx-auto px-4 py-8">Loading feed...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Activity Feed</h1>

      <div className="space-y-4">
        {feed.map((item, idx) => (
          <Card key={idx} className="p-4">
            {item.type === "tip" ? (
              <TipFeedItem data={item.data} />
            ) : (
              <BadgeFeedItem data={item.data} />
            )}
            <p className="text-xs text-muted-foreground mt-2">
              {new Date(item.timestamp).toLocaleString()}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TipFeedItem({ data }: any) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-2xl">💸</span>
      <div>
        <p>
          <Link
            href={`/profile/${data.from_profile.handle}`}
            className="font-semibold hover:underline"
          >
            {data.from_profile.handle}
          </Link>{" "}
          tipped{" "}
          <Link
            href={`/profile/${data.to_profile.handle}`}
            className="font-semibold hover:underline"
          >
            {data.to_profile.handle}
          </Link>{" "}
          {data.amount} ETH
        </p>
        {data.memo && (
          <p className="text-sm text-muted-foreground italic">"{data.memo}"</p>
        )}
      </div>
    </div>
  );
}

function BadgeFeedItem({ data }: any) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-2xl">🏆</span>
      <div>
        <p>
          <Link
            href={`/profile/${data.profile.handle}`}
            className="font-semibold hover:underline"
          >
            {data.profile.handle}
          </Link>{" "}
          earned the{" "}
          <Badge variant="secondary">
            {data.badge_type.replace(/_/g, " ")}
          </Badge>{" "}
          badge
        </p>
      </div>
    </div>
  );
}
```

---

### Search/Discovery Page

**File**: `app/search/page.tsx`

```typescript
"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Search as SearchIcon } from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (q.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/v1/search?q=${q}`
      );
      const data = await response.json();
      setResults(data.results || []);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-6">Discover Personas</h1>

      <div className="relative mb-6">
        <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by handle..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading && <p>Searching...</p>}

      <div className="space-y-3">
        {results.map((profile: any) => (
          <Link key={profile.address} href={`/profile/${profile.handle}`}>
            <Card className="p-4 hover:bg-accent transition">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground">
                  {profile.handle[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold">{profile.handle}</p>
                  <p className="text-sm text-muted-foreground">
                    Reputation: {profile.reputation?.score || 0}
                  </p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

---

### Deliverables Checklist (Sprint 3C)

- [ ] TipButton component with modal
- [ ] Tip transaction execution
- [ ] Activity feed page
- [ ] Feed items for tips and badges
- [ ] Search/discovery page
- [ ] Real-time updates (optional)
- [ ] Pagination for feed (optional)
- [ ] Mobile responsive
- [ ] Error handling
- [ ] Loading states

---

## Navigation Component

**File**: `app/components/Navigation.tsx`

```typescript
import Link from "next/link";
import { WalletConnect } from "./WalletConnect";

export function Navigation() {
  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          BasePersona
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/feed" className="hover:underline">
            Feed
          </Link>
          <Link href="/search" className="hover:underline">
            Discover
          </Link>
          <Link href="/leaderboard" className="hover:underline">
            Leaderboard
          </Link>
          <WalletConnect />
        </div>
      </div>
    </nav>
  );
}
```

---

## Testing Checklist

- [ ] Wallet connection works on mobile and desktop
- [ ] Handle claiming flow completes successfully
- [ ] Profile page loads correctly
- [ ] Tip transaction executes
- [ ] Feed displays recent activity
- [ ] Search returns accurate results
- [ ] All links work correctly
- [ ] Responsive on mobile devices
- [ ] Error states display properly

---

## Handoff to Phase 4

**Requirements for SDK Team:**

- [ ] All API integrations documented
- [ ] Contract interaction patterns established
- [ ] Reusable hooks identified
- [ ] Component library patterns defined

---

**Phase Owner**: Frontend Lead  
**Last Updated**: October 8, 2025
