# 🎨 Phase 3: Frontend Development - Implementation Plan

**Status**: 🚀 In Progress  
**Start Date**: October 22, 2025  
**Technology Stack**: Next.js 15 + OnchainKit + Reown AppKit + Wagmi + Viem

---

## 📋 Overview

Build a complete, production-ready frontend for BasePersona that integrates with:

- ✅ Smart Contracts (Phase 1) - Deployed on Base Sepolia
- ✅ REST API (Sprint 2C) - Running on http://localhost:3000
- ✅ Event Indexer (Sprint 2A) - Real-time blockchain monitoring
- ✅ Relayer Service (Sprint 2B) - Gasless transactions

## 🎯 Technology Decisions

### Wallet Integration Stack

- **Primary**: Base OnchainKit for Base-native features
- **Wallet Connection**: Reown AppKit (formerly WalletConnect) for multi-wallet support
  - ✅ **NOT using RainbowKit** (per user requirement)
  - Supports: MetaMask, Coinbase Wallet, WalletConnect, Trust Wallet, etc.
- **Web3 Layer**: Wagmi v2 + Viem v2
- **Smart Wallet**: Coinbase Smart Wallet (gasless transactions)

### UI/UX Stack

- **Framework**: Next.js 15 with App Router + Turbopack
- **Styling**: TailwindCSS 4 + ShadCN UI components
- **State**: TanStack Query (React Query) for server state
- **Notifications**: Sonner for toast notifications
- **Theme**: next-themes for dark/light mode

---

## 🏗️ Phase 3 Sprint Breakdown

### Sprint 3A: Wallet Integration & Core UI (Week 1)

**Goal**: Get wallet connection working with multiple providers + basic navigation

#### Tasks:

1. **Install & Configure Reown AppKit**

   ```bash
   npm install @reown/appkit @reown/appkit-adapter-wagmi
   ```

2. **Update Wagmi Configuration**

   - Add Reown AppKit connector
   - Configure wallet options (MetaMask, Coinbase, WalletConnect, etc.)
   - Keep OnchainKit provider for Base features

3. **Build Core Layout Components**

   - Navigation header with wallet connect button
   - Footer with social links
   - Responsive mobile menu
   - Loading states & error boundaries

4. **Create Base Pages**

   - Home/Landing page
   - Profile page (dynamic route: `/profile/[handle]`)
   - Dashboard page (user's own profile)
   - Explorer page (discover profiles)

5. **Add Smart Contract ABIs**
   - Copy ABIs from `/contracts/artifacts`
   - Create TypeScript types with wagmi CLI
   - Set up contract hooks

**Deliverables**:

- ✅ Multi-wallet connection working
- ✅ Responsive navigation
- ✅ Basic page routing
- ✅ Contract ABIs integrated

---

### Sprint 3B: Profile & Basename Integration (Week 2)

**Goal**: Complete profile system with Basename registration

#### Tasks:

1. **Basename Detection & Registration**

   - Check if connected wallet has Basename
   - "Claim Your Basename" flow
   - Integration with HandleRegistry contract
   - Gasless registration via Relayer (Sprint 2B)

2. **Profile Creation Flow**

   - Mint ProfileSBT on first registration
   - Upload profile data to IPFS (or Supabase for MVP)
   - Link Basename → Profile SBT
   - Success confirmation with transaction link

3. **Profile Display Page**

   - Fetch profile data from REST API
   - Display Basename, bio, avatar
   - Show wallet address & ENS (if any)
   - Display NFT collection preview
   - Show reputation score & badges

4. **Profile Editing**

   - Edit bio, avatar, social links
   - Update on-chain metadata
   - Optimistic UI updates
   - Form validation

5. **REST API Integration**
   - GET `/profiles` - List all profiles
   - GET `/profiles/:handle` - Get profile by Basename
   - GET `/profiles/address/:address` - Get profile by wallet
   - GET `/profiles/search?q=` - Search profiles
   - Error handling & loading states

**Deliverables**:

- ✅ Basename registration working
- ✅ Profile creation & editing
- ✅ Profile display pages
- ✅ REST API fully integrated

---

### Sprint 3C: Reputation & Tipping Features (Week 3)

**Goal**: Complete reputation system, tipping, and social features

#### Tasks:

1. **Reputation Display**

   - Fetch reputation from REST API
   - Display reputation score (0-1000)
   - Show badge tier (Bronze/Silver/Gold/Diamond)
   - Badge collection gallery
   - Reputation history timeline

2. **Tipping Interface**

   - "Send Tip" button on profiles
   - Tip amount selector (0.001, 0.01, 0.1, custom ETH)
   - Optional message with tip
   - Transaction confirmation modal
   - Success animation & confetti 🎉

3. **Tip History**

   - GET `/tips` - All tips
   - GET `/tips/sent/:address` - Tips sent by user
   - GET `/tips/received/:address` - Tips received
   - Display sender/receiver, amount, timestamp
   - Filter & sort options

4. **Badge System**

   - GET `/badges/:address` - User's badges
   - Display badge cards (icon, name, description)
   - Badge details modal
   - Share badge feature

5. **Activity Feed**

   - GET `/activity` - Recent activity across platform
   - Display: new profiles, tips sent, badges earned
   - Real-time updates (polling every 10s or WebSocket)
   - Infinite scroll pagination

6. **Social Features**

   - Follow/Unfollow users (future: on-chain follows)
   - Like/Boost profiles
   - Share profile link
   - QR code for profile

7. **Developer SDK Integration**
   - "Sign in with BasePersona" button component
   - React hooks: `usePersona`, `useTip`, `useReputation`
   - Example integration page

**Deliverables**:

- ✅ Reputation fully displayed
- ✅ Tipping working end-to-end
- ✅ Activity feed live
- ✅ Social features complete
- ✅ Developer SDK ready

---

## 🎨 Design System

### Color Palette (Base Theme)

```css
/* Primary - Base Blue */
--primary: 217 91% 60%;
--primary-foreground: 0 0% 100%;

/* Secondary - Base Gray */
--secondary: 240 5% 26%;
--secondary-foreground: 0 0% 100%;

/* Accent - Success Green */
--accent: 142 76% 36%;
--accent-foreground: 0 0% 100%;

/* Background */
--background: 0 0% 100%;
--foreground: 240 10% 3.9%;

/* Dark Mode */
.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
}
```

### Typography

- **Headings**: Geist Sans (already configured)
- **Body**: Geist Sans
- **Code/Mono**: Geist Mono
- **Sizes**:
  - H1: 48px/3rem
  - H2: 36px/2.25rem
  - H3: 30px/1.875rem
  - Body: 16px/1rem

### Spacing

- Container max-width: 1280px
- Section padding: 80px vertical, 20px horizontal
- Card padding: 24px
- Button height: 44px
- Input height: 40px

---

## 📁 Folder Structure

```
basepersona/
├── app/
│   ├── (auth)/              # Auth pages (future)
│   ├── (dashboard)/         # User dashboard
│   │   ├── page.tsx         # Dashboard home
│   │   ├── settings/        # Settings page
│   │   └── layout.tsx       # Dashboard layout
│   ├── profile/
│   │   └── [handle]/        # Dynamic profile pages
│   │       ├── page.tsx     # Profile view
│   │       └── edit/        # Edit profile
│   ├── explorer/            # Discover profiles
│   ├── components/          # Page-specific components
│   ├── providers.tsx        # Already exists
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Landing page
├── components/
│   ├── ui/                  # ShadCN components (already exists)
│   ├── basename/            # Basename-specific components
│   │   ├── ClaimBasename.tsx
│   │   ├── BasenameDisplay.tsx
│   │   └── BasenameSearch.tsx
│   ├── profile/             # Profile components
│   │   ├── ProfileCard.tsx
│   │   ├── ProfileHeader.tsx
│   │   ├── ProfileStats.tsx
│   │   └── ProfileEditor.tsx
│   ├── reputation/          # Reputation components
│   │   ├── ReputationScore.tsx
│   │   ├── BadgeCard.tsx
│   │   └── BadgeGallery.tsx
│   ├── tipping/             # Tipping components
│   │   ├── TipButton.tsx
│   │   ├── TipModal.tsx
│   │   └── TipHistory.tsx
│   ├── activity/            # Activity feed
│   │   ├── ActivityFeed.tsx
│   │   └── ActivityItem.tsx
│   └── layout/              # Layout components
│       ├── Header.tsx
│       ├── Footer.tsx
│       ├── Navigation.tsx
│       └── WalletButton.tsx
├── lib/
│   ├── api/                 # REST API client
│   │   ├── client.ts        # Axios/Fetch setup
│   │   ├── profiles.ts      # Profile endpoints
│   │   ├── reputation.ts    # Reputation endpoints
│   │   ├── tips.ts          # Tip endpoints
│   │   └── activity.ts      # Activity endpoints
│   ├── contracts/           # Contract interactions
│   │   ├── handleRegistry.ts
│   │   ├── profileSBT.ts
│   │   ├── tipVault.ts
│   │   └── reputationManager.ts
│   ├── hooks/               # Custom React hooks
│   │   ├── usePersona.ts
│   │   ├── useTip.ts
│   │   ├── useReputation.ts
│   │   └── useBasename.ts
│   └── utils.ts             # Utility functions
├── abis/                    # Contract ABIs (already exists)
├── public/                  # Static assets
└── wagmi.config.ts          # Already exists
```

---

## 🔌 API Integration Plan

### REST API Endpoints (Sprint 2C)

Base URL: `http://localhost:3000` (dev) → `https://api.basepersona.xyz` (prod)

| Endpoint                     | Method | Purpose               | Component       |
| ---------------------------- | ------ | --------------------- | --------------- |
| `/health`                    | GET    | Health check          | -               |
| `/profiles`                  | GET    | List all profiles     | Explorer        |
| `/profiles/:handle`          | GET    | Get profile by handle | Profile page    |
| `/profiles/address/:address` | GET    | Get by wallet         | Dashboard       |
| `/profiles/search?q=`        | GET    | Search profiles       | Search bar      |
| `/reputation/:address`       | GET    | Get reputation        | ReputationScore |
| `/tips`                      | GET    | All tips              | ActivityFeed    |
| `/tips/sent/:address`        | GET    | Tips sent             | TipHistory      |
| `/tips/received/:address`    | GET    | Tips received         | TipHistory      |
| `/badges/:address`           | GET    | User badges           | BadgeGallery    |
| `/activity`                  | GET    | Activity feed         | ActivityFeed    |

### Smart Contract Interactions

| Contract          | Method                            | Purpose           | Gas              | Component       |
| ----------------- | --------------------------------- | ----------------- | ---------------- | --------------- |
| HandleRegistry    | `claimHandle(string)`             | Claim Basename    | Free via Relayer | ClaimBasename   |
| HandleRegistry    | `getHandleForAddress(address)`    | Get user's handle | Free (view)      | Profile         |
| ProfileSBT        | `mint(address, string)`           | Create profile    | 0.001 ETH        | ProfileCreation |
| ProfileSBT        | `updateMetadata(uint256, string)` | Update profile    | 0.0005 ETH       | ProfileEditor   |
| TipVault          | `tip(address)`                    | Send tip          | Tip amount + gas | TipButton       |
| ReputationManager | `getReputation(address)`          | Get score         | Free (view)      | ReputationScore |
| ReputationManager | `mintBadge(address, BadgeType)`   | Award badge       | Admin only       | -               |

---

## 🚀 Environment Variables

Update `basepersona/.env.local`:

```bash
# OnchainKit (already configured)
NEXT_PUBLIC_ONCHAINKIT_API_KEY=your_coinbase_api_key

# Reown AppKit (WalletConnect)
NEXT_PUBLIC_REOWN_PROJECT_ID=your_walletconnect_project_id

# REST API
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_API_URL_PRODUCTION=https://api.basepersona.xyz

# Smart Contracts (Base Sepolia)
NEXT_PUBLIC_HANDLE_REGISTRY_ADDRESS=0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641
NEXT_PUBLIC_PROFILE_SBT_ADDRESS=0xb12218b2DFBa753Ed73C0d017a59806301dD774a
NEXT_PUBLIC_TIP_VAULT_ADDRESS=0xA2C11663B2D66D7E76B9A88bc176f480C4E62643
NEXT_PUBLIC_REPUTATION_MANAGER_ADDRESS=0x901879Feac349C7D787803320C0F0FBde8A5e80C

# Relayer Service (for gasless txs)
NEXT_PUBLIC_RELAYER_URL=http://localhost:3001

# Network
NEXT_PUBLIC_CHAIN_ID=84532
NEXT_PUBLIC_CHAIN_NAME=Base Sepolia

# Feature Flags
NEXT_PUBLIC_ENABLE_GASLESS=true
NEXT_PUBLIC_ENABLE_BASENAME_REGISTRATION=true

# Analytics (future)
# NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=
```

---

## ✅ Sprint 3A Checklist (Week 1)

### Dependencies

- [ ] Install Reown AppKit
- [ ] Install additional UI libraries (if needed)
- [ ] Copy contract ABIs from `/contracts/artifacts`

### Configuration

- [ ] Update `wagmi.config.ts` with Reown AppKit
- [ ] Update `app/providers.tsx` with AppKit provider
- [ ] Create `.env.local` with all variables
- [ ] Configure Reown project on cloud.reown.com

### Components

- [ ] Header with wallet connect button
- [ ] Navigation menu (mobile + desktop)
- [ ] Footer with links
- [ ] Loading spinner component
- [ ] Error boundary component
- [ ] Toast notification wrapper

### Pages

- [ ] Landing page (`app/page.tsx`)
- [ ] Dashboard page (`app/dashboard/page.tsx`)
- [ ] Profile page (`app/profile/[handle]/page.tsx`)
- [ ] Explorer page (`app/explorer/page.tsx`)
- [ ] 404 page

### Testing

- [ ] Wallet connection works (MetaMask, Coinbase)
- [ ] Network switching works (Base Sepolia)
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Dark/light mode toggle
- [ ] Navigation works on all pages

---

## 📊 Success Metrics

### Technical

- [ ] Page load time < 2s
- [ ] First Contentful Paint < 1s
- [ ] Lighthouse score > 90
- [ ] Zero console errors
- [ ] All TypeScript types strict
- [ ] 100% responsive (mobile-first)

### Functional

- [ ] Multi-wallet support (5+ wallets)
- [ ] Basename registration success rate > 95%
- [ ] Profile creation < 30s
- [ ] Tipping transaction < 10s
- [ ] Real-time activity updates
- [ ] Error handling for all edge cases

### UX

- [ ] Clear onboarding flow
- [ ] Helpful error messages
- [ ] Loading states everywhere
- [ ] Smooth animations
- [ ] Accessible (WCAG 2.1 AA)
- [ ] SEO optimized

---

## 🎯 Next Steps

1. **Get Reown Project ID**: Sign up at https://cloud.reown.com
2. **Install Dependencies**: Run npm install for new packages
3. **Update Wagmi Config**: Add Reown AppKit connector
4. **Build Header Component**: Start with wallet connect button
5. **Test Multi-Wallet**: Ensure MetaMask, Coinbase Wallet work

**Ready to begin Sprint 3A!** 🚀

---

## 📝 Notes

- OnchainKit handles Base-specific features (Smart Wallet, Name Service, etc.)
- Reown AppKit handles multi-wallet connection (MetaMask, WalletConnect, etc.)
- Wagmi provides the underlying Web3 hooks
- REST API (Sprint 2C) provides all indexed data
- Smart contracts handle on-chain interactions
- Relayer (Sprint 2B) enables gasless transactions

**Phase 3 ETA**: 3 weeks (3 sprints × 1 week each)  
**Current Sprint**: 3A - Wallet Integration & Core UI  
**Status**: 🚀 Starting now!
