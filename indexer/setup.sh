#!/bin/bash

# BasePersona Indexer Setup Script
# This script helps you complete Sprint 2A

set -e

echo "🚀 BasePersona Indexer Setup - Sprint 2A"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: This script must be run from the indexer/ directory${NC}"
    exit 1
fi

echo "Step 1: Checking prerequisites..."
echo ""

# Check Node.js
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo -e "${GREEN}✅ Node.js installed: $NODE_VERSION${NC}"
else
    echo -e "${RED}❌ Node.js not found. Please install Node.js 18+${NC}"
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    echo -e "${GREEN}✅ npm installed: $NPM_VERSION${NC}"
else
    echo -e "${RED}❌ npm not found${NC}"
    exit 1
fi

echo ""
echo "Step 2: Installing dependencies..."
echo ""

if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}✅ Dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠️  node_modules already exists, skipping npm install${NC}"
fi

echo ""
echo "Step 3: Checking configuration..."
echo ""

if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo -e "${GREEN}✅ .env file created${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Edit .env file with your actual values:${NC}"
    echo "   1. Supabase URL and service key"
    echo "   2. Contract addresses (after deployment)"
    echo ""
    read -p "Press Enter after you've updated .env file..."
else
    echo -e "${GREEN}✅ .env file exists${NC}"
fi

echo ""
echo "Step 4: Validating environment variables..."
echo ""

# Source .env and check required variables
if [ -f ".env" ]; then
    export $(grep -v '^#' .env | xargs)
fi

MISSING_VARS=()

check_var() {
    if [ -z "${!1}" ]; then
        MISSING_VARS+=("$1")
        echo -e "${RED}❌ $1 is not set${NC}"
    else
        # Mask sensitive values
        if [[ "$1" == *"KEY"* ]] || [[ "$1" == *"PRIVATE"* ]]; then
            MASKED="${!1:0:10}...${!1: -4}"
            echo -e "${GREEN}✅ $1 = $MASKED${NC}"
        else
            echo -e "${GREEN}✅ $1 = ${!1}${NC}"
        fi
    fi
}

echo "Checking required variables:"
check_var "BASE_WS_URL"
check_var "SUPABASE_URL"
check_var "SUPABASE_SERVICE_KEY"
check_var "HANDLE_REGISTRY_ADDRESS"
check_var "PROFILE_SBT_ADDRESS"
check_var "TIP_VAULT_ADDRESS"
check_var "REPUTATION_MANAGER_ADDRESS"

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
    echo ""
    echo -e "${RED}❌ Missing required environment variables:${NC}"
    for var in "${MISSING_VARS[@]}"; do
        echo "   - $var"
    done
    echo ""
    echo "Please update your .env file and run this script again."
    exit 1
fi

echo ""
echo "Step 5: Testing TypeScript compilation..."
echo ""

npx tsc --noEmit
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ TypeScript compilation successful${NC}"
else
    echo -e "${RED}❌ TypeScript compilation failed${NC}"
    exit 1
fi

echo ""
echo "Step 6: Checking database connection..."
echo ""

# Create a simple test script
cat > /tmp/test-supabase.js << 'EOF'
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

async function test() {
    try {
        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_SERVICE_KEY
        );
        
        const { data, error } = await supabase
            .from('profiles')
            .select('count')
            .limit(1);
        
        if (error) {
            console.error('❌ Database connection failed:', error.message);
            process.exit(1);
        }
        
        console.log('✅ Database connection successful');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

test();
EOF

node /tmp/test-supabase.js
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Supabase connection successful${NC}"
else
    echo -e "${RED}❌ Supabase connection failed${NC}"
    echo "   Please check your SUPABASE_URL and SUPABASE_SERVICE_KEY"
    exit 1
fi

rm /tmp/test-supabase.js

echo ""
echo "=========================================="
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Start the indexer:"
echo "   npm run dev"
echo ""
echo "2. In another terminal, test with transactions:"
echo "   cd ../contracts"
echo "   forge script script/TestIndexer.s.sol --rpc-url \$BASE_TESTNET_RPC_URL --broadcast"
echo ""
echo "3. Check indexer logs for event processing"
echo ""
echo "4. Verify data in Supabase Table Editor"
echo ""
echo "🎉 Sprint 2A is ready for testing!"
