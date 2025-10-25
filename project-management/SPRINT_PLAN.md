# 🗓️ **BasePersona Project Sprint Plan**

## **📋 Project Overview**

- **Duration**: ~21 days (3 weeks)
- **Team Structure**: Fullstack Web3 developers (Smart Contract, Backend, Frontend)
- **Goal**: Launch MVP for Base Hackathon with Basename integration, reputation system, and developer SDK
- **Start Date**: October 8, 2025
- **Target Launch**: October 29, 2025

---

## **Phase 0: Foundation & Setup (Days 0-2)**

**Duration**: 2 days  
**Dates**: October 8-9, 2025  
**Team**: Full team  
**Goal**: Establish project infrastructure and development environment

### **Deliverables**

- [ ] Repository structure created (`contracts/`, `frontend/`, `indexer/`, `relayer/`, `sdk/`)
- [ ] Smart contract project initialized (Foundry setup)
- [ ] Next.js frontend scaffolded with Wagmi, Viem, TailwindCSS, ShadCN
- [ ] Database schema designed (Postgres/Supabase)
- [ ] Development environment variables configured
- [ ] CI/CD pipeline basic setup (GitHub Actions)
- [ ] Base testnet RPC endpoints configured

### **Dependencies**

- Base testnet access
- Foundry installation
- Node.js environment
- Supabase project setup

### **Key Files to Create**

- `contracts/foundry.toml`
- `contracts/script/Deploy.s.sol`
- `frontend/.env.example`
- `.github/workflows/test.yml`
- `DATABASE_SCHEMA.sql`

---

## **Phase 1: Core Smart Contracts (Days 3-7)**

**Duration**: 5 days  
**Dates**: October 10-14, 2025  
**Team**: Smart Contract Developer(s)  
**Goal**: Build and test foundational smart contracts

### **Sprint 1A: Identity Contracts (Days 3-5)**

**Dates**: October 10-12, 2025

**Deliverables**

- [ ] `HandleRegistry.sol` - Basename-aware handle management
  - `claimHandle(string handle, string metadataCID)`
  - `resolveHandle(string handle) → address`
  - `ownerHandle(address user) → string`
  - Event: `HandleClaimed`
- [ ] `ProfileSBT.sol` - Non-transferable profile tokens (ERC-5192)
  - `mintProfile(address to, string metadataCID)`
  - `updateMetadata(uint256 tokenId, string metadataCID)`
  - Transfer restrictions implemented
  - Event: `ProfileMinted`
- [ ] Unit tests for both contracts (100% coverage)
- [ ] Integration tests for handle claiming flow

**Testing Checklist**

- [ ] Handle uniqueness enforcement
- [ ] Address-to-handle mapping accuracy
- [ ] SBT transfer restrictions work
- [ ] Metadata updates only by owner
- [ ] Event emission verification

### **Sprint 1B: Reputation & Tipping (Days 6-7)**

**Dates**: October 13-14, 2025

**Deliverables**

- [ ] `TipVault.sol` - Tip management system
  - `tip(address to, address token, uint256 amount, string memo)`
  - Multi-token support (ETH + ERC20)
  - Event: `TipSent`
- [ ] `ReputationManager.sol` - Badge issuance system
  - `issueBadge(address to, string badgeType)` with minter role
  - `getBadges(address user) → string[]`
  - Event: `BadgeMinted`
- [ ] Access control (OpenZeppelin roles)
- [ ] Unit tests for tipping and reputation
- [ ] Gas optimization review

**Testing Checklist**

- [ ] ETH and ERC20 tip transfers work
- [ ] Tip events emit correctly with memo
- [ ] Only minter role can issue badges
- [ ] Badge retrieval works correctly
- [ ] Gas costs within acceptable range (<100k gas per operation)

### **Sprint 1C: Deployment (End of Day 7)**

**Date**: October 14, 2025 (Evening)

**Deliverables**

- [ ] Deploy all contracts to Base testnet
- [ ] Verify contracts on BaseScan
- [ ] Document contract addresses in `.env` and README
- [ ] Test transactions on testnet
- [ ] Create deployment report

**Deployment Checklist**

- [ ] All contracts deployed successfully
- [ ] Contract verification completed
- [ ] Test transaction executed for each contract function
- [ ] Addresses documented in `DEPLOYED_CONTRACTS.md`

---

## **Phase 2: Backend Infrastructure (Days 8-12)**

**Duration**: 5 days  
**Dates**: October 15-19, 2025  
**Team**: Backend Developer(s)  
**Goal**: Build indexer, relayer, and API services

### **Sprint 2A: Event Indexer (Days 8-10)**

**Dates**: October 15-17, 2025

**Deliverables**

- [ ] Indexer service (Node.js + ethers.js/viem)
  - Subscribe to Base testnet WebSocket
  - Listen for `HandleClaimed`, `ProfileMinted`, `TipSent`, `BadgeMinted`
  - Write events to Supabase database
- [ ] Database implementation
  - `profiles` table
  - `tips` table
  - `badges` table
  - `reputation` table
- [ ] Idempotency checks (prevent duplicate processing)
- [ ] Error handling & retry logic
- [ ] Monitoring: log latest processed block

**Key Files**

- `indexer/src/index.ts`
- `indexer/src/handlers/handleClaimed.ts`
- `indexer/src/handlers/tipSent.ts`
- `indexer/src/db/client.ts`
- `indexer/Dockerfile`

**Testing Checklist**

- [ ] Indexer connects to Base testnet
- [ ] Events are correctly parsed and stored
- [ ] Duplicate events are ignored
- [ ] Reconnection logic works after disconnect
- [ ] Block height tracking accurate

### **Sprint 2B: Relayer/Paymaster Service (Days 10-11)**

**Dates**: October 17-18, 2025

**Deliverables**

- [ ] Simple relayer API (Express.js)
  - Endpoint: `POST /v1/relayer/claim`
  - Accept signed attestation payload
  - Verify signature & timestamp
  - Execute `claimHandle` transaction on behalf of user
- [ ] Rate limiting (per IP, per address)
- [ ] Replay protection (nonce + timestamp validation)
- [ ] Gas budget monitoring
- [ ] Secure wallet key management (env variables)

**Key Files**

- `relayer/src/index.ts`
- `relayer/src/routes/claim.ts`
- `relayer/src/middleware/rateLimit.ts`
- `relayer/src/utils/verifySignature.ts`
- `relayer/src/services/gasMonitor.ts`

**Security Checklist**

- [ ] Signature verification implemented
- [ ] Timestamp expiry check (5 min window)
- [ ] Rate limit: 3 claims per address per day
- [ ] Rate limit: 10 requests per IP per hour
- [ ] Private key stored in secure env variable
- [ ] Gas balance monitoring with alerts

### **Sprint 2C: REST API & GraphQL (Days 11-12)**

**Dates**: October 18-19, 2025

**Deliverables**

- [ ] API endpoints
  - `GET /v1/profile/:handle` - Get profile by handle
  - `GET /v1/profile/address/:address` - Get profile by address
  - `GET /v1/feed?limit=&cursor=` - Get activity feed
  - `GET /v1/badges/:address` - Get user badges
  - `POST /v1/relayer/claim` - Gasless claim
- [ ] GraphQL schema (optional, if time permits)
- [ ] Response caching (Redis or in-memory)
- [ ] CORS configuration
- [ ] API documentation (Swagger/OpenAPI)

**Key Files**

- `api/src/routes/profile.ts`
- `api/src/routes/feed.ts`
- `api/src/routes/badges.ts`
- `api/docs/swagger.json`
- `api/src/cache/redis.ts`

**API Testing Checklist**

- [ ] All endpoints return correct data format
- [ ] Error handling for invalid inputs
- [ ] CORS allows frontend domain
- [ ] Caching reduces database load
- [ ] Response times under 200ms (cached)

---

## **Phase 3: Frontend Development (Days 13-17)**

**Duration**: 5 days  
**Dates**: October 20-24, 2025  
**Team**: Frontend Developer(s)  
**Goal**: Build user-facing application with wallet integration

### **Sprint 3A: Wallet & Basename Integration (Days 13-14)**

**Dates**: October 20-21, 2025

**Deliverables**

- [ ] Wallet connection UI (Wagmi + RainbowKit)
- [ ] Basename detection logic
  - Check if connected wallet owns Basename
  - Display existing Basename or prompt registration
- [ ] "Claim Handle" flow UI
  - Handle input validation
  - Generate signed attestation
  - Submit to relayer API
  - Loading states & error handling
- [ ] Temporary subname generation (`0xabc.basepersona.base`)

**Key Components**

- `app/components/WalletConnect.tsx`
- `app/components/BasenameCheck.tsx`
- `app/components/ClaimHandleModal.tsx`
- `app/hooks/useBasename.ts`
- `app/utils/signAttestation.ts`

**UI/UX Checklist**

- [ ] Wallet connection smooth with RainbowKit
- [ ] Loading states visible during checks
- [ ] Clear error messages for failed claims
- [ ] Success confirmation with transaction link
- [ ] Mobile responsive design

### **Sprint 3B: Profile Pages (Days 15-16)**

**Dates**: October 22-23, 2025

**Deliverables**

- [ ] Profile overview component
  - Display Basename
  - Reputation badge visualization (Bronze/Silver/Gold/Diamond)
  - AI-generated persona summary (static for MVP)
  - Wallet activity stats
- [ ] Profile metadata display
  - NFTs, POAPs, DAO memberships
  - Transaction history summary
- [ ] Edit profile functionality
  - Update metadata
  - Upload avatar to IPFS
- [ ] Shareable profile links (`/profile/:handle`)

**Key Components**

- `app/profile/[handle]/page.tsx`
- `app/components/ProfileCard.tsx`
- `app/components/ReputationBadge.tsx`
- `app/components/ActivityStats.tsx`
- `app/components/EditProfileModal.tsx`

**Feature Checklist**

- [ ] Profile loads from API by handle
- [ ] Badge tier displayed correctly
- [ ] Avatar upload to IPFS works
- [ ] Shareable URL works
- [ ] Edit only available to profile owner

### **Sprint 3C: Social Features & Tipping (Day 17)**

**Date**: October 24, 2025

**Deliverables**

- [ ] Tip UI component
  - Select token (ETH or ERC20)
  - Input amount
  - Optional memo
  - Execute `TipVault.tip()` transaction
- [ ] Activity feed page
  - Display recent tips
  - Display new badges earned
  - Display profile updates
- [ ] User discovery/search
  - Search by handle
  - Browse top-ranked personas

**Key Components**

- `app/components/TipButton.tsx`
- `app/components/TipModal.tsx`
- `app/feed/page.tsx`
- `app/components/FeedItem.tsx`
- `app/search/page.tsx`

**Interaction Checklist**

- [ ] Tip transaction succeeds
- [ ] Memo appears in transaction
- [ ] Feed updates in real-time
- [ ] Search returns accurate results
- [ ] Top personas ranked by reputation

---

## **Phase 4: Developer SDK & Integration (Days 18-19)**

**Duration**: 2 days  
**Dates**: October 25-26, 2025  
**Team**: Full team (collaborative)  
**Goal**: Create reusable SDK for third-party developers

### **Deliverables**

- [ ] TypeScript SDK package (`@basepersona/sdk`)
  - `resolveHandle(handle): Promise<Profile>`
  - `claimHandle(signedAttestation): Promise<TxReceipt>`
  - `tip(signer, recipient, amount, token): Promise<TxReceipt>`
  - `getBadges(address): Promise<Badge[]>`
- [ ] React hooks
  - `usePersona(handle)`
  - `useReputation(address)`
  - `useFeed()`
- [ ] SDK documentation with examples
- [ ] NPM package preparation
- [ ] Demo integration in sample dApp

**Key Files**

- `sdk/src/index.ts`
- `sdk/src/client.ts`
- `sdk/src/hooks/usePersona.ts`
- `sdk/README.md`
- `sdk/examples/next-js-integration.tsx`
- `sdk/package.json`

**SDK Requirements**

- [ ] Works with vanilla JS and React
- [ ] TypeScript types exported
- [ ] Error handling documented
- [ ] Code examples for all functions
- [ ] Published to NPM (test version)

---

## **Phase 5: Testing & Polish (Days 20-21)**

**Duration**: 2 days  
**Dates**: October 27-28, 2025  
**Team**: Full team  
**Goal**: End-to-end testing, bug fixes, and final polish

### **Day 20: Testing & Bug Fixes**

**Date**: October 27, 2025

**Deliverables**

- [ ] **End-to-end testing**
  - Complete onboarding flow (wallet → claim → profile)
  - Tip flow (send & receive)
  - Badge issuance flow
  - SDK integration test
- [ ] **Security audit checklist**
  - Smart contract reentrancy checks
  - Relayer rate limit validation
  - API authentication review
  - SQL injection prevention
- [ ] **Performance optimization**
  - Frontend bundle size optimization
  - API response time benchmarking
  - Indexer lag monitoring
  - Database query optimization

**Testing Matrix**

- [ ] Chrome desktop - all flows
- [ ] Firefox desktop - all flows
- [ ] Safari desktop - all flows
- [ ] Chrome mobile - critical paths
- [ ] Safari iOS - critical paths

### **Day 21: Documentation & Deployment**

**Date**: October 28, 2025

**Deliverables**

- [ ] **Documentation**
  - User guide / README
  - Developer integration guide
  - Architecture diagrams
  - API reference docs
  - Video demo recording (3-5 min)
- [ ] **Deployment**
  - Deploy frontend to Vercel
  - Deploy backend services (Railway/Fly.io)
  - Deploy indexer service
  - Configure production environment variables
  - SSL/TLS certificates
- [ ] **Monitoring setup**
  - Sentry error tracking configured
  - Indexer health dashboard
  - Relayer balance alerts
  - Uptime monitoring (UptimeRobot)

**Launch Checklist**

- [ ] All services deployed and running
- [ ] Custom domain configured
- [ ] Analytics tracking enabled
- [ ] Error monitoring active
- [ ] Demo video published
- [ ] README.md complete with screenshots
- [ ] Hackathon submission prepared

---

## **🚨 Critical Path & Dependencies**

```
Phase 0 (Setup) - Days 0-2
    ↓
Phase 1 (Smart Contracts) - Days 3-7
    ↓ [BLOCKING]
Phase 2 (Backend) - Days 8-12
    ↓ [BLOCKING]
Phase 3 (Frontend) - Days 13-17
    ↓
Phase 4 (SDK) - Days 18-19
    ↓
Phase 5 (Testing & Polish) - Days 20-21
    ↓
🚀 LAUNCH - October 29, 2025
```

**Parallel Tracks**

- Phase 2 (Backend) and early Phase 3 (Frontend setup) can overlap
- SDK development can start during Phase 3 if contracts are stable

---

## **🎯 Sprint Ceremonies & Management**

### **Daily Standups** (15 min @ 9:00 AM)

- What did you complete yesterday?
- What are you working on today?
- Any blockers?

### **Sprint Reviews** (End of each phase)

- Demo completed features
- Review deliverables checklist
- Identify carryover tasks
- Update project board

### **Risk Mitigation**

- **Smart contract bugs**: Allocate buffer time for audits/fixes
- **Indexer lag**: Implement fallback direct RPC queries
- **Relayer downtime**: Add manual transaction fallback
- **Basename integration issues**: Mock service for testing
- **Time overruns**: Prioritize P0 features, defer P1 to post-MVP

---

## **📊 Success Metrics**

**MVP Launch Criteria**

- ✅ Users can connect wallet and claim Basename
- ✅ Profile displays reputation badge
- ✅ Tipping works end-to-end
- ✅ Developer SDK functional with documented API
- ✅ Zero critical security vulnerabilities
- ✅ Demo video recorded
- ✅ All services deployed and accessible

**Performance Targets**

- Profile page load: < 2 seconds
- Transaction confirmation: < 10 seconds
- API response time: < 200ms (cached)
- Indexer lag: < 5 blocks behind chain head

---

## **🔄 Post-MVP Roadmap (Future Sprints)**

### **Phase 6: Advanced Features** (Post-Hackathon)

- AI persona summaries (OpenAI integration)
- BaseGraph social network visualization
- Gasless transactions via ERC-4337
- Multi-chain reputation aggregation
- DAO governance for badge criteria
- Mobile app (React Native)

### **Phase 7: Ecosystem Growth**

- Partner integrations (marketplaces, social dApps)
- Mainnet launch
- Incentive programs for early adopters
- Developer grants for SDK integrations
- Marketing & community building
- Security audit (CertiK/OpenZeppelin)

---

## **📝 Notes & Updates**

### **Change Log**

- **Oct 8, 2025**: Initial sprint plan created
- _Add updates here as sprints progress_

### **Team Contacts**

- Smart Contract Lead: [Name/Contact]
- Backend Lead: [Name/Contact]
- Frontend Lead: [Name/Contact]
- Project Manager: [Name/Contact]

### **Important Links**

- GitHub Repo: [URL]
- Figma Designs: [URL]
- Supabase Dashboard: [URL]
- Base Testnet Explorer: https://sepolia.basescan.org/
- Deployment: [Production URL]

---

**Last Updated**: October 8, 2025  
**Version**: 1.0
