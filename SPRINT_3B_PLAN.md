# 🚀 Sprint 3B: Profile & Basename Integration

**Status**: 🔄 In Progress  
**Start Date**: October 22, 2025  
**Duration**: ~1 week  
**Prerequisites**: ✅ Sprint 3A Complete

---

## 🎯 Sprint Goals

Build the complete profile system including:

1. Basename detection & registration
2. Profile creation with ProfileSBT minting
3. Profile display pages
4. Profile editing
5. REST API integration for all profile data

---

## 📋 Tasks Breakdown

### Task 1: REST API Client Setup

**Time**: 30 mins  
**Files**: `lib/api/client.ts`, `lib/api/profiles.ts`

Create API client wrapper for all REST API calls:

- Base configuration with error handling
- Profile endpoints wrapper
- TypeScript types for API responses

### Task 2: Basename Detection Hook

**Time**: 1 hour  
**Files**: `lib/hooks/useBasename.ts`, `lib/contracts/handleRegistry.ts`

Build hook to detect if user has claimed a Basename:

- Check HandleRegistry contract
- Fetch handle for connected address
- Loading and error states

### Task 3: Basename Registration Component

**Time**: 2 hours  
**Files**: `components/basename/ClaimBasename.tsx`

Multi-step registration flow:

1. Check if handle is available
2. Preview handle (username.base.eth)
3. Submit transaction (gasless via Relayer)
4. Success confirmation

### Task 4: Profile Creation Flow

**Time**: 2 hours  
**Files**: `components/profile/ProfileCreation.tsx`

Create profile after Basename registration:

1. Mint ProfileSBT
2. Upload metadata (IPFS or Supabase)
3. Link to Basename
4. Success state

### Task 5: Profile Display Page

**Time**: 3 hours  
**Files**: `app/profile/[handle]/page.tsx`, `components/profile/ProfileCard.tsx`

Dynamic profile page showing:

- Profile header (avatar, handle, bio)
- Wallet address
- Reputation score & badges
- Recent activity
- Tip button
- Edit button (if own profile)

### Task 6: Profile Editing

**Time**: 2 hours  
**Files**: `app/profile/[handle]/edit/page.tsx`, `components/profile/ProfileEditor.tsx`

Edit profile form:

- Bio textarea
- Avatar upload
- Social links
- Save to contract/IPFS
- Optimistic updates

### Task 7: Profile Search & Discovery

**Time**: 1.5 hours  
**Files**: Update `app/explorer/page.tsx`

Integrate profile search:

- Search by Basename
- Search by wallet address
- Display results in grid
- Click to view profile

### Task 8: Dashboard Integration

**Time**: 1 hour  
**Files**: Update `app/dashboard/page.tsx`

Update dashboard to:

- Show profile status
- "Create Profile" CTA if no profile
- Edit profile link
- Display own stats

---

## 🏗️ File Structure

```
basepersona/
├── lib/
│   ├── api/
│   │   ├── client.ts           # Axios/Fetch wrapper
│   │   ├── profiles.ts         # Profile API calls
│   │   └── types.ts            # TypeScript types
│   ├── contracts/
│   │   ├── handleRegistry.ts   # HandleRegistry interactions
│   │   ├── profileSBT.ts       # ProfileSBT interactions
│   │   └── types.ts            # Contract types
│   └── hooks/
│       ├── useBasename.ts      # Basename detection hook
│       ├── useProfile.ts       # Profile data hook
│       └── useProfileMutation.ts # Profile update hook
├── components/
│   ├── basename/
│   │   ├── ClaimBasename.tsx   # Registration flow
│   │   ├── BasenameDisplay.tsx # Show .base.eth name
│   │   └── BasenameSearch.tsx  # Search available handles
│   └── profile/
│       ├── ProfileCard.tsx     # Profile card component
│       ├── ProfileHeader.tsx   # Profile header section
│       ├── ProfileCreation.tsx # Create profile flow
│       ├── ProfileEditor.tsx   # Edit profile form
│       └── ProfileStats.tsx    # Stats display
└── app/
    ├── profile/
    │   └── [handle]/
    │       ├── page.tsx        # View profile
    │       └── edit/
    │           └── page.tsx    # Edit profile
    ├── dashboard/
    │   └── page.tsx            # Updated dashboard
    └── explorer/
        └── page.tsx            # Updated explorer
```

---

## 🔌 API Integration

### REST API Endpoints (Sprint 2C)

| Endpoint                     | Method | Usage             | Component    |
| ---------------------------- | ------ | ----------------- | ------------ |
| `/profiles`                  | GET    | List all profiles | Explorer     |
| `/profiles/:handle`          | GET    | Get by handle     | Profile page |
| `/profiles/address/:address` | GET    | Get by address    | Dashboard    |
| `/profiles/search?q=`        | GET    | Search            | Search bar   |

### Smart Contract Calls

| Contract       | Method                            | Purpose           | Gas            |
| -------------- | --------------------------------- | ----------------- | -------------- |
| HandleRegistry | `claimHandle(string)`             | Register Basename | FREE (Relayer) |
| HandleRegistry | `getHandleForAddress(address)`    | Check handle      | FREE (view)    |
| ProfileSBT     | `mint(address, string)`           | Create profile    | 0.001 ETH      |
| ProfileSBT     | `updateMetadata(uint256, string)` | Update bio        | 0.0005 ETH     |

---

## 🎨 UI/UX Flow

### New User Flow

```
1. Connect Wallet
   ↓
2. Dashboard: "No profile detected"
   ↓
3. Click "Create Profile"
   ↓
4. Basename Registration:
   - Enter desired handle
   - Check availability
   - Preview: "yourname.base.eth"
   - Claim (gasless)
   ↓
5. Profile Creation:
   - Add bio (optional)
   - Upload avatar (optional)
   - Mint ProfileSBT
   ↓
6. Success! View Profile
```

### Existing User Flow

```
1. Connect Wallet
   ↓
2. Detect Basename & Profile
   ↓
3. Show Dashboard with stats
   ↓
4. Can edit profile or view public profile
```

---

## 📦 New Dependencies

```bash
# For IPFS (if using for metadata)
npm install ipfs-http-client

# For image uploads
npm install react-dropzone

# Already have:
# - wagmi (contract interactions)
# - viem (utilities)
# - @tanstack/react-query (caching)
```

---

## ✅ Sprint 3B Checklist

### Setup

- [ ] Create API client wrapper
- [ ] Set up TypeScript types
- [ ] Create contract interaction helpers

### Basename System

- [ ] useBasename hook (detect handle)
- [ ] ClaimBasename component (registration)
- [ ] BasenameDisplay component (show .base.eth)
- [ ] BasenameSearch component (check availability)
- [ ] Gasless registration via Relayer

### Profile System

- [ ] ProfileCreation component (mint SBT)
- [ ] ProfileCard component (display)
- [ ] ProfileHeader component
- [ ] ProfileEditor component (edit)
- [ ] ProfileStats component

### Pages

- [ ] Profile page: `/profile/[handle]`
- [ ] Profile edit page: `/profile/[handle]/edit`
- [ ] Update Dashboard with profile status
- [ ] Update Explorer with search

### API Integration

- [ ] GET all profiles
- [ ] GET profile by handle
- [ ] GET profile by address
- [ ] Search profiles
- [ ] Error handling & loading states

### Testing

- [ ] Basename detection works
- [ ] Basename registration works (gasless)
- [ ] Profile creation works
- [ ] Profile display works
- [ ] Profile editing works
- [ ] Search works
- [ ] All API calls successful

---

## 🎯 Success Criteria

- [ ] User can claim Basename without gas
- [ ] User can create profile with bio
- [ ] Profile pages load from REST API
- [ ] Edit profile updates metadata
- [ ] Search finds profiles by handle
- [ ] Dashboard shows profile status
- [ ] All flows work on mobile
- [ ] Loading states everywhere
- [ ] Error messages are helpful

---

## 🚀 Implementation Order

1. **API Client** (foundation)
2. **Basename Detection** (check existing)
3. **Basename Registration** (claim new)
4. **Profile Display** (view existing)
5. **Profile Creation** (mint new)
6. **Profile Editing** (update)
7. **Search & Discovery** (find others)
8. **Dashboard Integration** (bring it all together)

---

## 📝 Next Steps

Ready to start Sprint 3B! We'll build:

1. API client infrastructure
2. Basename detection and registration
3. Complete profile system
4. Integration with all existing components

**Estimated Completion**: End of day / tomorrow  
**Current Progress**: 0% → Target: 100%

Let's begin! 🚀
