# BasePersona - Phase 0 Complete! 🎉

## ✅ What We've Set Up (Using OnchainKit)

### 1. **Project Structure** ✓

```
basePersona/
├── contracts/          # Foundry smart contracts (Initialized)
├── basepersona/        # Next.js frontend (OnchainKit configured)
├── indexer/           # Event indexer (Directory created)
├── relayer/           # Gasless relayer (Directory created)
├── api/               # REST API (Directory created)
├── sdk/               # Developer SDK (Directory created)
├── database/          # PostgreSQL schema (Complete)
├── docs/              # Documentation
├── scripts/           # Setup scripts
└── project-management/ # Sprint planning
```

### 2. **Smart Contracts (Foundry)** ✓

- ✅ Foundry initialized with Base Sepolia config
- ✅ OpenZeppelin contracts installed
- ✅ `foundry.toml` configured for Base chain
- ✅ Environment template created

### 3. **Frontend (Next.js + OnchainKit)** ✓

- ✅ **OnchainKit** configured instead of RainbowKit
- ✅ Wagmi config with Coinbase Smart Wallet
- ✅ Providers setup with OnchainKitProvider
- ✅ WalletConnect component with Basename support
- ✅ Environment variables template

### 4. **Database** ✓

- ✅ Complete PostgreSQL schema with:
  - Profiles, Tips, Badges, Reputation tables
  - Auto-update triggers
  - Indexes for performance
  - Row Level Security policies

---

## 🎯 Why We Chose OnchainKit

### Key Advantages:

1. **Native Basename Integration** - Built-in Basename resolution
2. **Base-Optimized** - Official Coinbase/Base toolkit
3. **Smart Wallet Support** - Gasless transactions ready
4. **Better DX** - Simpler than RainbowKit for Base projects
5. **Identity Components** - `<Name />`, `<Avatar />`, `<Address />` out of the box

### OnchainKit Features We're Using:

```tsx
// Wallet connection with Basename
<ConnectWallet>
  <Avatar />
  <Name />  {/* Auto-resolves Basename */}
</ConnectWallet>

// Identity display
<Identity>
  <Avatar address="0x..." />
  <Name address="0x..." />  {/* Shows Basename if available */}
  <Address address="0x..." />
  <EthBalance address="0x..." />
</Identity>

// Basename in dropdown
<WalletDropdownBasename />
```

---

## 🚀 Quick Start

### Option 1: Automated Setup (Recommended)

```bash
./scripts/setup-phase-0.sh
```

### Option 2: Manual Installation

```bash
# Install frontend dependencies
cd basepersona
npm install wagmi viem @tanstack/react-query @coinbase/onchainkit

# Install ShadCN UI
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card input dialog toast label avatar badge

# Set up environment files
cp .env.local.example .env.local
cd ../contracts
cp .env.example .env

# Test Foundry
forge build

# Test Next.js
cd ../basepersona
npm run dev
```

---

## 📝 Environment Variables Needed

### Frontend (.env.local)

```bash
NEXT_PUBLIC_ONCHAINKIT_API_KEY=       # Get from https://portal.cdp.coinbase.com/
NEXT_PUBLIC_COINBASE_PROJECT_ID=      # Optional
NEXT_PUBLIC_API_URL=http://localhost:3002
NEXT_PUBLIC_RELAYER_URL=http://localhost:3001
```

### Contracts (.env)

```bash
PRIVATE_KEY=                          # Your deployer wallet
BASESCAN_API_KEY=                     # Get from https://basescan.org/
BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
```

### Backend (Coming in Phase 2)

```bash
SUPABASE_URL=                         # Create project at https://supabase.com
SUPABASE_SERVICE_KEY=
```

---

## 🗄️ Database Setup

1. Create Supabase project: https://supabase.com
2. Go to SQL Editor
3. Copy and run `/database/schema.sql`
4. Verify tables created:
   - profiles
   - tips
   - badges
   - reputation
   - posts
   - indexer_state

---

## ✅ Verification Checklist

Before moving to Phase 1:

- [ ] `cd contracts && forge build` - Compiles successfully
- [ ] `cd basepersona && npm run dev` - Runs on localhost:3000
- [ ] OnchainKit API key obtained
- [ ] Supabase database created and schema applied
- [ ] Environment files configured
- [ ] Git initialized (optional)

---

## 📚 Documentation Created

1. **docs/ONCHAINKIT_SETUP.md** - Why OnchainKit over RainbowKit
2. **docs/PHASE_0_INSTALLATION_GUIDE.md** - Complete setup guide
3. **database/schema.sql** - Full database schema
4. **scripts/setup-phase-0.sh** - Automated setup script

---

## 🎓 OnchainKit Resources

- **Documentation**: https://onchainkit.xyz/
- **API Portal**: https://portal.cdp.coinbase.com/
- **Base Docs**: https://docs.base.org/
- **Basename Docs**: https://docs.base.org/base-names/

---

## 🐛 Troubleshooting

### Wallet Not Connecting?

- Ensure OnchainKit API key is valid
- Check you're on Base Sepolia network
- Try clearing browser cache

### Basename Not Showing?

- User needs to have claimed a Basename
- OnchainKit API key must be configured
- Check chain ID matches (84532 for Sepolia)

### Build Errors?

```bash
# Clear caches
cd basepersona
rm -rf .next node_modules
npm install
npm run dev
```

---

## ➡️ Next Phase

**Phase 1: Smart Contracts Development** (Days 3-7)

We'll build:

1. HandleRegistry.sol
2. ProfileSBT.sol
3. TipVault.sol
4. ReputationManager.sol

See `project-management/PHASE_1_SMART_CONTRACTS.md` for details.

---

## 🎉 You're Ready!

Phase 0 is complete. The foundation is solid with OnchainKit providing seamless Basename integration and Base-optimized wallet functionality.

**Key Achievement**: BasePersona now has native Basename support through OnchainKit! 🎯

Run the setup script or manual commands above, then proceed to Phase 1!
