# Phase 0: Foundation & Setup

**Duration**: 2 days (October 8-9, 2025)  
**Team**: Full team  
**Status**: 🟡 In Progress

---

## Objectives

Establish complete project infrastructure and development environment to enable all teams to work in parallel.

---

## Deliverables Checklist

### Repository Structure

- [ ] Create `contracts/` directory with Foundry setup
- [ ] Create `frontend/` directory with Next.js app (already initialized)
- [ ] Create `indexer/` directory for event listener service
- [ ] Create `relayer/` directory for gasless transaction service
- [ ] Create `sdk/` directory for developer SDK
- [ ] Create `docs/` directory for documentation
- [ ] Create `scripts/` directory for deployment and utility scripts

### Smart Contract Setup (Foundry)

- [ ] Install Foundry (`curl -L https://foundry.paradigm.xyz | bash`)
- [ ] Initialize Foundry project: `forge init contracts`
- [ ] Install OpenZeppelin contracts: `forge install OpenZeppelin/openzeppelin-contracts`
- [ ] Configure `foundry.toml` with Base testnet settings
- [ ] Create `contracts/script/Deploy.s.sol` deployment script
- [ ] Create `contracts/test/` directory structure
- [ ] Add `.env.example` for contract environment variables

### Frontend Setup (Next.js)

- [ ] Configure Wagmi for Base chain
- [ ] Install and configure Viem
- [ ] Install TailwindCSS (if not already done)
- [ ] Install ShadCN UI components
- [ ] Install RainbowKit for wallet connection
- [ ] Create `app/components/` directory structure
- [ ] Create `app/hooks/` directory for custom hooks
- [ ] Create `app/lib/` for utilities
- [ ] Configure environment variables (`.env.local`)
- [ ] Add Base testnet to Wagmi config

### Backend Services Setup

- [ ] Create Node.js project structure for indexer
  - `indexer/package.json`
  - `indexer/src/index.ts`
  - `indexer/tsconfig.json`
- [ ] Create Node.js project structure for relayer
  - `relayer/package.json`
  - `relayer/src/index.ts`
  - `relayer/tsconfig.json`
- [ ] Create API server structure
  - `api/package.json`
  - `api/src/routes/`
  - `api/src/middleware/`

### Database Setup (Supabase)

- [ ] Create Supabase project
- [ ] Design database schema
- [ ] Create `database/schema.sql` file
- [ ] Create migration files
- [ ] Set up database tables:
  - `profiles`
  - `tips`
  - `badges`
  - `reputation`
  - `posts` (optional)
- [ ] Configure Row Level Security (RLS) policies
- [ ] Get Supabase connection credentials
- [ ] Test database connection

### CI/CD Pipeline

- [ ] Create `.github/workflows/test-contracts.yml`
- [ ] Create `.github/workflows/test-frontend.yml`
- [ ] Create `.github/workflows/deploy.yml`
- [ ] Configure GitHub secrets for deployment
- [ ] Add Foundry tests to CI
- [ ] Add ESLint/Prettier to CI

### Environment Configuration

- [ ] Base testnet RPC URL
- [ ] Supabase API keys
- [ ] Contract deployer wallet private key (for testnet)
- [ ] IPFS/web3.storage API key
- [ ] Frontend environment variables
- [ ] Relayer wallet setup (separate from deployer)

### Documentation

- [ ] Create `CONTRIBUTING.md`
- [ ] Create `SETUP.md` with local development instructions
- [ ] Create `CONTRACTS.md` for smart contract documentation
- [ ] Create `.env.example` files for all projects
- [ ] Update main `README.md` with project overview

---

## File Structure to Create

```
basePersona/
├── contracts/
│   ├── src/
│   │   ├── HandleRegistry.sol
│   │   ├── ProfileSBT.sol
│   │   ├── TipVault.sol
│   │   └── ReputationManager.sol
│   ├── test/
│   │   ├── HandleRegistry.t.sol
│   │   ├── ProfileSBT.t.sol
│   │   ├── TipVault.t.sol
│   │   └── ReputationManager.t.sol
│   ├── script/
│   │   └── Deploy.s.sol
│   ├── foundry.toml
│   └── .env.example
│
├── frontend/ (basepersona/)
│   ├── app/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── lib/
│   │   └── profile/[handle]/
│   ├── public/
│   ├── .env.local.example
│   └── wagmi.config.ts
│
├── indexer/
│   ├── src/
│   │   ├── index.ts
│   │   ├── handlers/
│   │   ├── db/
│   │   └── types/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── relayer/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── services/
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── api/
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   └── services/
│   ├── package.json
│   └── tsconfig.json
│
├── sdk/
│   ├── src/
│   │   ├── index.ts
│   │   ├── client.ts
│   │   └── hooks/
│   ├── package.json
│   └── README.md
│
├── database/
│   ├── schema.sql
│   └── migrations/
│
├── docs/
│   ├── architecture.md
│   └── api-reference.md
│
├── scripts/
│   ├── setup.sh
│   └── deploy.sh
│
└── project-management/
    ├── SPRINT_PLAN.md
    └── PHASE_*.md
```

---

## Environment Variables Template

### Contracts (.env)

```bash
# Base Testnet
BASE_TESTNET_RPC_URL=https://sepolia.base.org
ETHERSCAN_API_KEY=your_basescan_api_key
PRIVATE_KEY=your_deployer_private_key

# Contract Addresses (populated after deployment)
HANDLE_REGISTRY_ADDRESS=
PROFILE_SBT_ADDRESS=
TIP_VAULT_ADDRESS=
REPUTATION_MANAGER_ADDRESS=
```

### Frontend (.env.local)

```bash
NEXT_PUBLIC_CHAIN_ID=84532
NEXT_PUBLIC_RPC_URL=https://sepolia.base.org
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id

# Contract Addresses
NEXT_PUBLIC_HANDLE_REGISTRY=
NEXT_PUBLIC_PROFILE_SBT=
NEXT_PUBLIC_TIP_VAULT=
NEXT_PUBLIC_REPUTATION_MANAGER=
```

### Indexer (.env)

```bash
BASE_RPC_URL=https://sepolia.base.org
BASE_WS_URL=wss://sepolia.base.org

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_KEY=your_service_key

# Contract Addresses
HANDLE_REGISTRY_ADDRESS=
PROFILE_SBT_ADDRESS=
TIP_VAULT_ADDRESS=
REPUTATION_MANAGER_ADDRESS=

# Monitoring
SENTRY_DSN=
```

### Relayer (.env)

```bash
BASE_RPC_URL=https://sepolia.base.org
RELAYER_PRIVATE_KEY=your_relayer_private_key

# Rate Limiting
RATE_LIMIT_PER_ADDRESS=3
RATE_LIMIT_WINDOW_HOURS=24

# Contract Addresses
HANDLE_REGISTRY_ADDRESS=

# Monitoring
SENTRY_DSN=
```

---

## Database Schema (schema.sql)

```sql
-- Profiles table
CREATE TABLE profiles (
  address TEXT PRIMARY KEY,
  handle TEXT UNIQUE NOT NULL,
  basename TEXT,
  metadata_cid TEXT,
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_handle ON profiles(handle);
CREATE INDEX idx_profiles_basename ON profiles(basename);

-- Tips table
CREATE TABLE tips (
  id SERIAL PRIMARY KEY,
  tx_hash TEXT UNIQUE NOT NULL,
  from_address TEXT NOT NULL,
  to_address TEXT NOT NULL,
  token_address TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  memo TEXT,
  block_number BIGINT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_tips_from ON tips(from_address);
CREATE INDEX idx_tips_to ON tips(to_address);
CREATE INDEX idx_tips_timestamp ON tips(timestamp DESC);

-- Badges table
CREATE TABLE badges (
  id SERIAL PRIMARY KEY,
  address TEXT NOT NULL,
  badge_type TEXT NOT NULL,
  badge_token_id TEXT,
  tx_hash TEXT UNIQUE NOT NULL,
  block_number BIGINT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_badges_address ON badges(address);
CREATE INDEX idx_badges_type ON badges(badge_type);

-- Reputation snapshots table
CREATE TABLE reputation (
  address TEXT PRIMARY KEY,
  score NUMERIC DEFAULT 0,
  rank INTEGER,
  tips_sent INTEGER DEFAULT 0,
  tips_received INTEGER DEFAULT 0,
  badges_count INTEGER DEFAULT 0,
  last_activity TIMESTAMPTZ,
  last_updated TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reputation_score ON reputation(score DESC);

-- Posts table (optional for MVP)
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  author_address TEXT NOT NULL REFERENCES profiles(address),
  content_cid TEXT NOT NULL,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_posts_author ON posts(author_address);
CREATE INDEX idx_posts_created ON posts(created_at DESC);

-- Processed blocks table (for indexer idempotency)
CREATE TABLE processed_blocks (
  block_number BIGINT PRIMARY KEY,
  block_hash TEXT NOT NULL,
  processed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexer state table
CREATE TABLE indexer_state (
  id INTEGER PRIMARY KEY DEFAULT 1,
  last_processed_block BIGINT NOT NULL,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);
```

---

## Dependencies Installation Commands

### Contracts

```bash
cd contracts
curl -L https://foundry.paradigm.xyz | bash
foundryup
forge install OpenZeppelin/openzeppelin-contracts
forge install OpenZeppelin/openzeppelin-contracts-upgradeable
```

### Frontend

```bash
cd basepersona
npm install wagmi viem @tanstack/react-query
npm install @rainbow-me/rainbowkit
npm install @web3modal/wagmi (alternative)
npx shadcn-ui@latest init
npm install ethers # if needed for some utils
```

### Backend Services

```bash
# Indexer
cd indexer
npm init -y
npm install ethers dotenv @supabase/supabase-js
npm install -D typescript @types/node tsx

# Relayer
cd relayer
npm init -y
npm install express ethers dotenv cors express-rate-limit
npm install -D typescript @types/express @types/node tsx

# API
cd api
npm init -y
npm install express @supabase/supabase-js dotenv cors
npm install -D typescript @types/express @types/node tsx
```

---

## Team Assignments

### Smart Contract Developer

- Set up Foundry project
- Create contract interfaces
- Configure deployment scripts

### Backend Developer

- Set up indexer project structure
- Set up relayer project structure
- Create database schema in Supabase

### Frontend Developer

- Configure Wagmi and RainbowKit
- Set up component library (ShadCN)
- Create base layout and navigation

### DevOps/Full-stack

- Set up CI/CD pipelines
- Configure environment variables
- Set up monitoring (Sentry accounts)

---

## Success Criteria

- [ ] All team members can run local development environment
- [ ] Smart contracts compile successfully with `forge build`
- [ ] Frontend runs on `localhost:3000`
- [ ] Database schema created in Supabase
- [ ] All `.env.example` files documented
- [ ] GitHub repository organized with proper structure
- [ ] CI pipeline runs successfully (even if tests are minimal)

---

## Blockers & Risks

| Risk                           | Impact | Mitigation                                      |
| ------------------------------ | ------ | ----------------------------------------------- |
| Foundry installation issues    | High   | Use Docker image as fallback                    |
| Base testnet RPC rate limits   | Medium | Use multiple RPC providers (Alchemy, Infura)    |
| Supabase free tier limits      | Low    | Monitor usage, upgrade if needed                |
| Team member environment issues | Medium | Detailed setup documentation + pairing sessions |

---

## Next Phase

Once Phase 0 is complete, **Phase 1** (Smart Contract Development) can begin immediately.

**Handoff Requirements:**

- All folders created with basic project structure
- Environment variables documented
- Team has access to all services (Supabase, Base testnet)
- Contract interfaces designed and reviewed

---

**Phase Owner**: Project Manager / Tech Lead  
**Last Updated**: October 8, 2025
