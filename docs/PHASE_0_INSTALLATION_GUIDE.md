# Phase 0 Setup - Installation Guide

## ✅ Completed Tasks

### 1. Project Structure ✓

- Created all required directories (indexer, relayer, api, sdk, database, docs, scripts)
- Initialized Foundry for smart contracts
- Next.js app already set up

### 2. Smart Contracts Setup ✓

- Foundry initialized in `/contracts`
- OpenZeppelin contracts installed
- `foundry.toml` configured for Base Sepolia and Mainnet
- `.env.example` created with all required environment variables

### 3. Database Schema ✓

- Complete PostgreSQL schema created in `/database/schema.sql`
- Includes tables for: profiles, tips, badges, reputation, posts
- Auto-update triggers for reputation scores
- Row Level Security (RLS) policies for Supabase
- Indexes for query optimization

### 4. Frontend Configuration ✓

- **OnchainKit** configured (Base-optimized wallet solution)
- `wagmi.config.ts` created with Coinbase Smart Wallet
- `providers.tsx` with OnchainKit integration
- `WalletConnect.tsx` component with Basename support
- `.env.local.example` with all frontend variables

---

## 🚀 Next Steps: Installation Commands

### Install Frontend Dependencies

```bash
cd basepersona
npm install wagmi viem @tanstack/react-query @coinbase/onchainkit
```

### Install ShadCN UI

```bash
npx shadcn-ui@latest init
```

When prompted, use these settings:

- Style: Default
- Base color: Slate
- CSS variables: Yes

Then install common components:

```bash
npx shadcn-ui@latest add button card input dialog toast label avatar badge
```

### Set Up Environment Variables

```bash
# Contracts
cd contracts
cp .env.example .env
# Edit .env and add your private key and BaseScan API key

# Frontend
cd ../basepersona
cp .env.local.example .env.local
# Get OnchainKit API key from: https://portal.cdp.coinbase.com/
```

### Set Up Supabase Database

1. Create a Supabase project at https://supabase.com
2. In the SQL Editor, run the schema from `/database/schema.sql`
3. Save your Supabase URL and keys for the indexer/API

---

## 📋 Verification Checklist

Before moving to Phase 1, verify:

- [ ] `forge build` compiles successfully in `/contracts`
- [ ] `npm run dev` starts Next.js app in `/basepersona`
- [ ] Database tables created in Supabase
- [ ] Environment variables configured
- [ ] OnchainKit wallet connection works

---

## 🎯 Why OnchainKit Instead of RainbowKit?

### Advantages for BasePersona:

1. **Native Basename Support**

   - Built-in Basename resolution and display
   - `WalletDropdownBasename` component shows user's Basename
   - No extra integration work needed

2. **Base-Optimized**

   - Designed specifically for Base chain
   - Better performance on Base
   - Coinbase Smart Wallet support (gasless features)

3. **Simpler Integration**

   - Fewer dependencies
   - Less configuration
   - Better TypeScript support

4. **Identity Components**

   - `<Avatar />` - Auto-fetches avatar
   - `<Name />` - Shows ENS/Basename
   - `<Address />` - Formatted address display
   - `<EthBalance />` - Balance display

5. **Future-Proof**
   - Official Coinbase/Base toolkit
   - Regular updates and support
   - Better ecosystem alignment

### Example Usage:

```tsx
import { Name, Avatar } from '@coinbase/onchainkit/identity';

// Automatically resolves and displays Basename
<Name address="0x..." />
<Avatar address="0x..." />
```

---

## 🔧 OnchainKit Key Features We'll Use

### 1. Wallet Connection

- Smart Wallet (gasless transactions)
- Traditional wallet support
- Social login integration

### 2. Identity Components

- Basename resolution
- Avatar display
- Address formatting

### 3. Transaction Components

- Transaction confirmation UI
- Gas estimation
- Error handling

### 4. Basename Integration

- Automatic Basename lookup
- Basename claiming UI (if available)
- Profile linking

---

## 📚 Resources

- [OnchainKit Documentation](https://onchainkit.xyz/)
- [Base Documentation](https://docs.base.org/)
- [Basename Documentation](https://docs.base.org/base-names/)
- [Wagmi Documentation](https://wagmi.sh/)
- [Foundry Book](https://book.getfoundry.sh/)

---

## 🐛 Common Issues & Solutions

### Issue: OnchainKit API Key Not Working

**Solution**: Get a valid key from https://portal.cdp.coinbase.com/

### Issue: Wagmi Config Errors

**Solution**: Ensure you're using Wagmi v2+ which is compatible with OnchainKit

### Issue: Smart Wallet Not Appearing

**Solution**: Set `preference: 'smartWalletOnly'` in coinbaseWallet connector

### Issue: Basename Not Resolving

**Solution**: Ensure you have a valid OnchainKit API key and are on Base/Base Sepolia

---

## 📝 Phase 0 Complete!

Once installation is complete, you're ready to move to **Phase 1: Smart Contracts Development**.

**Updated Status in project-management/README.md:**

- [x] Phase 0: Foundation ✅

**Next Phase:** Phase 1 - Smart Contracts (Days 3-7)
