# Technical Architecture — BasePersona

BasePersona is a decentralized identity and reputation layer for the Base ecosystem, built to merge social reputation, ENS/Basename identity, and verifiable activity badges into a unified onchain persona.
This technical document describes the architecture that powers BasePersona, detailing system layers, onchain integrations, and data flow logic.

---

# 1 — High-level system components

1. **Smart Contracts (on Base)**

   - `HandleRegistry` (Basename-aware): claim & resolve handles; emits `HandleClaimed`.
   - `ProfileSBT`: non-transferable (ERC-5192-like) token storing metadataCID pointer.
   - `TipVault`: tipping transfers + emits `TipSent`.
   - `ReputationManager`: mints badge SBTs & stores badge events or pointers.
   - `Paymaster/Relayer` helper contract (if using ERC-4337 or simpler meta-tx pattern).

2. **Offchain Services**

   - **Relayer / Paymaster Service** — accepts signed meta-ops, enforces quotas, pays gas.
   - **Indexer (BaseGraph or custom)** — listens to onchain events and writes normalized rows to DB.
   - **API Server / SDK** — GraphQL/REST wrapper around DB for frontend and third-party apps.
   - **Worker jobs** — reputation computation, badge issuance triggers, cleanup.

3. **Storage**

   - **IPFS / web3.storage** (profile JSON, avatars, post CIDs).
   - Optionally **Ceramic** for mutable profile docs.

4. **Frontend**

   - Next.js app: onboarding, claim basename, profile, feed, tipping UI.
   - Integrations: Wagmi/Viem, RainbowKit (or custom embedded wallet fallback).

5. **Developer Tools**

   - TypeScript SDK with hooks: `usePersona`, `resolveBasename`, `tipUser`, `claimHandle`.
   - CLI & scripts (deploy, verify, migrate).

6. **Monitoring & Observability**

   - Logs: Sentry for app errors.
   - Metrics: Prometheus + Grafana for relayer/indexer.
   - Alerts for relayer failures, indexing lag, paymaster drain.

---

# 2 — System flow (sequence overview)

## Flow A — Basename-aware Gasless Onboard & Persona Claim

1. User connects wallet.
2. Frontend calls `lookupBasename(address)` from Base provider.
3. If none:

   - Frontend shows claim UI -> user chooses handle.
   - Frontend constructs a `claimHandle` meta-tx signed by user (or signs an attestation proving intent).
   - Send meta-tx to Relayer API.

4. Relayer verifies anti-abuse rules and calls `HandleRegistry.claimHandle(handle, metadataCID)` in a sponsored tx or via ERC-4337 bundler.
5. Contract mints ProfileSBT (or emits HandleClaimed). Event indexed.
6. Indexer writes profile row; API responds with persona available.

## Flow B — ENS/Basename Linking (if user has external Basename)

1. User provides proof of Basename ownership (sign message or check reverse record).
2. Frontend verifies and writes Basename into profile metadata (IPFS) + updates onchain pointer if needed.
3. Indexer associates Basename -> persona.

## Flow C — Tip

1. User presses Tip; frontend prompts wallet to call `TipVault.tip(recipient, token, amount, memo)`.
2. `TipSent` event emitted with indexed memo.
3. Indexer updates tip metrics and triggers badge job if thresholds met.

## Flow D — Reputation & Badge Issuance

1. Indexer aggregates events -> metrics tables (tipsReceived, tipsSent, posts).
2. Periodic worker computes reputation score and triggers `ReputationManager.issueBadge(user, badgeType)` if thresholds reached (this is an onchain call by an admin/or automated minter role).
3. Badge SBT minted & event recorded.

---

# 3 — Smart contract interfaces (concise)

### HandleRegistry.sol (concept)

```solidity
interface IHandleRegistry {
  event HandleClaimed(address indexed owner, string handle, string metadataCID);
  function claimHandle(string calldata handle, string calldata metadataCID) external;
  function resolveHandle(string calldata handle) external view returns (address);
  function ownerHandle(address user) external view returns (string memory);
}
```

### ProfileSBT.sol (ERC-5192 style)

```solidity
contract ProfileSBT is ERC721 { // with transfer disabled via override
  function mintProfile(address to, string calldata metadataCID) external;
  function updateMetadata(uint256 tokenId, string calldata metadataCID) external;
  event ProfileMinted(address indexed owner, uint256 tokenId, string metadataCID);
}
```

### TipVault.sol

```solidity
contract TipVault {
  event TipSent(address indexed from, address indexed to, address token, uint256 amount, string memo);
  function tip(address to, address token, uint256 amount, string calldata memo) external payable;
  // simple withdraw/aggregation functions for recipients
}
```

### ReputationManager.sol

```solidity
contract ReputationManager {
  event BadgeMinted(address indexed to, string badgeType, uint256 badgeId);
  function issueBadge(address to, string calldata badgeType) external; // onlyMinter
  function getBadges(address user) external view returns (string[] memory);
}
```

---

# 4 — Onchain events (for indexer)

- `HandleClaimed(address owner, string handle, string metadataCID)`
- `ProfileMinted(address owner, uint256 tokenId, string metadataCID)`
- `TipSent(address from, address to, address token, uint256 amount, string memo)`
- `BadgeMinted(address to, string badgeType, uint256 badgeId)`

Indexer subscribes to these and upserts DB rows.

---

# 5 — Database schema (Postgres / Supabase) — minimal tables

```sql
-- profiles
CREATE TABLE profiles (
  address TEXT PRIMARY KEY,
  handle TEXT UNIQUE,
  metadata_cid TEXT,
  basename TEXT,
  created_at timestamptz,
  updated_at timestamptz
);

-- posts (if any)
CREATE TABLE posts (
  id TEXT PRIMARY KEY, -- ipfs cid or uuid
  author TEXT REFERENCES profiles(address),
  cid TEXT,
  created_at timestamptz
);

-- tips
CREATE TABLE tips (
  id SERIAL PRIMARY KEY,
  tx_hash TEXT,
  from_addr TEXT,
  to_addr TEXT,
  token TEXT,
  amount numeric,
  memo TEXT,
  timestamp timestamptz
);

-- badges
CREATE TABLE badges (
  id SERIAL PRIMARY KEY,
  address TEXT,
  badge_type TEXT,
  badge_token_id TEXT,
  issued_at timestamptz
);

-- reputation snapshots
CREATE TABLE reputation (
  address TEXT PRIMARY KEY,
  score numeric,
  last_updated timestamptz
);
```

---

# 6 — Indexer design (event-driven)

- **Implementation:** Node.js worker (ethers.js / viem) that:

  - Connects to Base RPC/WebSocket.
  - Subscribes to events from the contract addresses.
  - Normalizes events -> writes to Postgres.
  - Implements idempotency: store processed `txHash` to avoid double-processing.

- **Performance:** batch inserts for high throughput; retry & dead-letter queue.
- **Optional:** The Graph subgraph (longer integration time but great querying). For hackathon, a lightweight indexer is faster.

---

# 7 — Paymaster / Relayer design

Two options based on time:

### Option A — Simple Relayer (fast)

- User signs a minimal approval/attestation message (not full ERC-4337 UserOp).
- Relayer constructs and sends real transaction on behalf of user with `claimHandle` — relayer uses `from` as caller but stores `signedIntent` proof to avoid malicious claims. When minting SBT, store original signed attestation in event metadata or IPFS for auditability.

**Pros:** fast to implement, simpler.
**Cons:** centralization/trust in relayer.

### Option B — ERC-4337 Paymaster (full AA)

- Implement a Paymaster contract compatible with account abstraction and a bundler.
  **Pros:** more decentralized and reusable.
  **Cons:** more complexity and time.

For hackathon: Option A is acceptable if you clearly mark trust model in docs; Option B is preferable long-term.

Relayer responsibilities:

- Rate-limit per IP/address.
- Replay protection & nonce checks (verify signed message timestamp).
- Gas budget policy to avoid drain.

---

# 8 — SDK & APIs

### REST endpoints (examples)

- `GET /v1/profile/:handle` → profile object with badges, Basename, metadataCID.
- `GET /v1/profile/address/:address`
- `GET /v1/feed?limit=&cursor=`
- `POST /v1/relayer/claim` → accepts signed attestation + metadataCID, returns relayer tx hash (used only for gasless flow)

### SDK (TypeScript)

- `resolveHandle(handle): Promise<Profile>`
- `claimHandle(signedAttestation): Promise<TxReceipt>`
- `tip(signer, recipient, amount, token): Promise<TxReceipt>`
- React hooks: `usePersona(handle)`, `useFeed()`.

Embed short sample:

```ts
const sdk = new BasePersonaSDK({ apiBase: "https://api.basepersona.xyz" });
const profile = await sdk.resolveHandle("layinton");
```

---

# 9 — Security & Anti-abuse

**Onchain**

- Use `onlyMinter` roles for badge mints; store minter role multisig controlled (or a DAO later).
- ProfileSBT non-transferable by design.
- Handle uniqueness enforced with hashing and checks.

**Offchain / Relayer**

- Rate limiting per IP/wallet, KYC threshold for higher sponsorship.
- Signed attestation must include nonce & timestamp; relayer checks expiry.
- Quotas: per address/day and per IP.
- Require small user actions to reduce sybil risk (e.g., mini social verification, CAPTCHAs, or micro-stake requirement).

**Data privacy**

- No PII collected unless user inputs it; store IPFS CIDs only.
- Allow users to update metadata via SBT owner-only action.

---

# 10 — Scalability & Cost optimizations

- Anchor heavy data to IPFS, not chain.
- Use event-only anchoring for posts (emit CID).
- Batch badge issuance offchain then mint in bulk if possible.
- Cache frequently-read queries in Redis for feed and profile pages.

---

# 11 — Dev / CI / Deployment

- **Contracts:** Foundry + tests. Use Etherscan verification on Base testnet/mainnet.
- **Backend & SDK:** TypeScript (Node.js), deploy to Vercel (APIs serverless) or Heroku for relayer (Node process).
- **Indexer:** Dockerized worker running in a small VM (e.g., Railway, Fly.io) connected to Postgres.
- **CI:** GitHub Actions for tests, lints, contract compile/test, and deploy scripts.
- **Secrets:** Store wallets (relayer keys) in secure vault (GitHub Secrets), monitor balance.

---

# 12 — Monitoring & Observability

- Track indexer lag (latest processed block vs chain head).
- Relayer tx success/failure rate.
- Paymaster balance & spend rate.
- Errors: Sentry.
- Metrics: Prometheus + Grafana dashboards (uptime, event rate).

---

# 13 — Deployment checklist (minimum viable for hackathon)

1. Smart contracts: write + unit tests (HandleRegistry, ProfileSBT, TipVault, ReputationManager). ✅
2. Deploy to Base testnet. ✅
3. Simple Relayer: accept signed attestation and send txs. ✅
4. Indexer: subscribe to events & write to Supabase. ✅
5. Next.js frontend: wallet connect, claim flow, profile page, tip UI. ✅
6. SDK: minimal wrappers for `resolveHandle`, `claim` and `tip`. ✅
7. Demo flows & README, deploy frontend to Vercel. ✅

---

# 14 — Roadmap / immediate next tasks (actionable sprint)

### Day 0 (right now)

- Create repo scaffolds: `contracts/`, `frontend/`, `indexer/`, `relayer/`, `sdk/`.
- Write contract interfaces and initial using foundry

### Day 1–3

- Implement & test `HandleRegistry` + `ProfileSBT`.
- Implement event emission and local tests.

### Day 4–6

- Implement TipVault & ReputationManager (simple badge issuance).
- Deploy contracts to Base testnet.

### Day 7–9

- Build Relayer API + attestation format; implement rate-limits.
- Start indexer to consume events.

### Day 10–13

- Frontend onboarding UI (Basename check + claim flow).
- Profile page & feed.

### Day 14–17

- Hook up Tip UI, test end-to-end.
- Automate badge issuance worker.

### Day 18–21

- Polish, tests, demo recording, security checklist.

---

# 15 — Example attestation payload (for relayer)

User signs JSON:

```json
{
  "action": "CLAIM_HANDLE",
  "handle": "layinton",
  "metadataCID": "ipfs://bafy....",
  "timestamp": 1699999999,
  "nonce": "random-uuid"
}
```

Relayer verifies signature and timestamp before submitting.

---
