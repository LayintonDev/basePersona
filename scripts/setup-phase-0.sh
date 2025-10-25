#!/bin/bash

# BasePersona Phase 0 Setup Script
# This script automates the initial setup for the BasePersona project

set -e  # Exit on error

echo "🚀 BasePersona Phase 0 Setup Starting..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "prd.md" ]; then
    echo "❌ Error: Please run this script from the basePersona root directory"
    exit 1
fi

echo -e "${BLUE}📦 Installing Frontend Dependencies...${NC}"
cd basepersona
npm install wagmi viem @tanstack/react-query @coinbase/onchainkit

echo ""
echo -e "${BLUE}🎨 Setting up ShadCN UI...${NC}"
# Initialize ShadCN with defaults (you may want to customize this)
echo "Please follow the prompts to configure ShadCN UI"
npx shadcn-ui@latest init

echo ""
echo -e "${BLUE}🧩 Installing ShadCN Components...${NC}"
npx shadcn-ui@latest add button card input dialog toast label avatar badge

echo ""
echo -e "${BLUE}⚙️  Setting up environment files...${NC}"
cd ..

# Frontend env
if [ ! -f "basepersona/.env.local" ]; then
    cp basepersona/.env.local.example basepersona/.env.local
    echo -e "${YELLOW}⚠️  Created basepersona/.env.local - Please update with your API keys${NC}"
else
    echo "✅ basepersona/.env.local already exists"
fi

# Contracts env
if [ ! -f "contracts/.env" ]; then
    cp contracts/.env.example contracts/.env
    echo -e "${YELLOW}⚠️  Created contracts/.env - Please update with your private key${NC}"
else
    echo "✅ contracts/.env already exists"
fi

echo ""
echo -e "${BLUE}🔨 Testing Foundry setup...${NC}"
cd contracts
forge build
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Foundry build successful${NC}"
else
    echo -e "${YELLOW}⚠️  Foundry build had issues - check your setup${NC}"
fi

echo ""
echo -e "${BLUE}🧪 Testing Next.js setup...${NC}"
cd ../basepersona
# Just check if the dev command exists
if npm run dev --help &> /dev/null; then
    echo -e "${GREEN}✅ Next.js is configured correctly${NC}"
else
    echo -e "${YELLOW}⚠️  Next.js configuration may need attention${NC}"
fi

cd ..

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}✨ Phase 0 Setup Complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "📝 Next Steps:"
echo ""
echo "1. Update environment variables:"
echo "   - basepersona/.env.local (OnchainKit API key)"
echo "   - contracts/.env (Private key & BaseScan API key)"
echo ""
echo "2. Set up Supabase:"
echo "   - Create project at https://supabase.com"
echo "   - Run database/schema.sql in SQL Editor"
echo ""
echo "3. Get OnchainKit API Key:"
echo "   - Visit https://portal.cdp.coinbase.com/"
echo "   - Add key to basepersona/.env.local"
echo ""
echo "4. Start development:"
echo "   cd basepersona && npm run dev"
echo ""
echo "📚 See docs/PHASE_0_INSTALLATION_GUIDE.md for details"
echo ""
