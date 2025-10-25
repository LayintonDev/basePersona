#!/bin/bash

# BasePersona API Test Script
# Tests all endpoints to verify API is working

BASE_URL="http://localhost:3000"

echo "🧪 BasePersona API Test Suite"
echo "=============================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Function to test endpoint
test_endpoint() {
    local name=$1
    local url=$2
    local expected_status=${3:-200}
    
    echo -n "Testing: $name... "
    
    response=$(curl -s -w "\n%{http_code}" "$url")
    status_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | head -n-1)
    
    if [ "$status_code" -eq "$expected_status" ]; then
        echo -e "${GREEN}✓ PASS${NC} (HTTP $status_code)"
        PASSED=$((PASSED + 1))
        
        # Show response snippet
        if command -v jq &> /dev/null; then
            echo "$body" | jq -C '.' | head -n 5
        else
            echo "$body" | head -c 200
        fi
        echo ""
    else
        echo -e "${RED}✗ FAIL${NC} (Expected: $expected_status, Got: $status_code)"
        FAILED=$((FAILED + 1))
        echo "$body"
        echo ""
    fi
}

echo "📡 Testing Core Endpoints"
echo "-------------------------"

# Health check
test_endpoint "Health Check" "$BASE_URL/v1/health" 200

# Root endpoint
test_endpoint "Root Endpoint" "$BASE_URL/" 200

echo ""
echo "📚 Testing Documentation"
echo "------------------------"

# Swagger docs (returns HTML)
test_endpoint "Swagger UI" "$BASE_URL/api-docs" 301

echo ""
echo "👤 Testing Profile Endpoints"
echo "-----------------------------"

# Profile endpoints (will return 404 if no data, but API is working)
test_endpoint "Get All Profiles" "$BASE_URL/v1/profiles?limit=5" 200

# Search (will return 400 if no query, which is correct)
test_endpoint "Search Profiles (no query)" "$BASE_URL/v1/profiles/search" 400

# Search with query
test_endpoint "Search Profiles (with query)" "$BASE_URL/v1/profiles/search?q=test" 200

# Profile by address (404 expected if no data)
test_endpoint "Profile by Address" "$BASE_URL/v1/profile/address/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B"

echo ""
echo "⭐ Testing Reputation Endpoints"
echo "--------------------------------"

test_endpoint "Reputation by Address" "$BASE_URL/v1/reputation/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B" 200

echo ""
echo "💰 Testing Tips Endpoints"
echo "--------------------------"

test_endpoint "All Tips" "$BASE_URL/v1/tips/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B?limit=5" 200
test_endpoint "Tips Sent" "$BASE_URL/v1/tips/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B/sent?limit=5" 200
test_endpoint "Tips Received" "$BASE_URL/v1/tips/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B/received?limit=5" 200

echo ""
echo "🏆 Testing Badges Endpoints"
echo "----------------------------"

test_endpoint "Badges by Address" "$BASE_URL/v1/badges/0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B?limit=5" 200

echo ""
echo "📰 Testing Feed Endpoints"
echo "-------------------------"

test_endpoint "Activity Feed" "$BASE_URL/v1/feed?limit=5" 200

echo ""
echo "=============================="
echo "📊 Test Results"
echo "=============================="
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed${NC}"
    exit 1
fi
