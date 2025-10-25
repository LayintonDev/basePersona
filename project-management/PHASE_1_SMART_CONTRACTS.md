# Phase 1: Core Smart Contracts

**Duration**: 5 days (October 10-14, 2025)  
**Team**: Smart Contract Developer(s)  
**Status**: ⚪ Not Started

---

## Objectives

Build, test, and deploy all core smart contracts to Base testnet with comprehensive test coverage and security considerations.

---

## Sprint 1A: Identity Contracts (Days 3-5)

**Dates**: October 10-12, 2025

### HandleRegistry.sol

**Purpose**: Manage unique handle claiming and resolution, similar to ENS but simpler.

**Key Functions:**

```solidity
// Claim a unique handle
function claimHandle(string calldata handle, string calldata metadataCID) external

// Resolve handle to address
function resolveHandle(string calldata handle) external view returns (address)

// Get handle for an address
function ownerHandle(address user) external view returns (string memory)

// Update metadata
function updateMetadata(string calldata metadataCID) external

// Check if handle is available
function isHandleAvailable(string calldata handle) external view returns (bool)
```

**Events:**

```solidity
event HandleClaimed(address indexed owner, string handle, string metadataCID);
event MetadataUpdated(address indexed owner, string metadataCID);
```

**Requirements:**

- [ ] Handle must be unique (case-insensitive)
- [ ] Handle length: 3-20 characters
- [ ] Only alphanumeric and hyphens allowed
- [ ] One handle per address
- [ ] Gas-efficient storage using mappings
- [ ] Owner can update metadata only

**Test Cases:**

- [ ] Successful handle claim
- [ ] Duplicate handle rejection
- [ ] Invalid character rejection
- [ ] Handle too short/long rejection
- [ ] Metadata update by owner
- [ ] Metadata update rejection by non-owner
- [ ] Handle resolution accuracy
- [ ] Gas cost measurement

---

### ProfileSBT.sol

**Purpose**: Non-transferable Soulbound Token (SBT) representing user profiles.

**Key Functions:**

```solidity
// Mint profile SBT
function mintProfile(address to, string calldata metadataCID) external returns (uint256)

// Update profile metadata
function updateMetadata(uint256 tokenId, string calldata metadataCID) external

// Get profile metadata
function tokenURI(uint256 tokenId) external view returns (string memory)

// Check if address has profile
function hasProfile(address user) external view returns (bool)

// Get token ID by address
function tokenOfOwner(address owner) external view returns (uint256)

// Override transfer functions to make non-transferable
function transferFrom(address from, address to, uint256 tokenId) external pure override
function safeTransferFrom(address from, address to, uint256 tokenId) external pure override
function approve(address to, uint256 tokenId) external pure override
function setApprovalForAll(address operator, bool approved) external pure override
```

**Events:**

```solidity
event ProfileMinted(address indexed owner, uint256 indexed tokenId, string metadataCID);
event MetadataUpdated(uint256 indexed tokenId, string metadataCID);
event Locked(uint256 indexed tokenId); // ERC-5192 compatibility
```

**Requirements:**

- [ ] Inherits from ERC721
- [ ] One token per address maximum
- [ ] Transfer functions revert (non-transferable)
- [ ] Only owner can update metadata
- [ ] Token URI returns IPFS link
- [ ] Implement ERC-5192 interface for SBT standard

**Test Cases:**

- [ ] Mint profile successfully
- [ ] Prevent double minting to same address
- [ ] Transfer reverts with clear error message
- [ ] Approve reverts with clear error message
- [ ] Metadata update by owner succeeds
- [ ] Metadata update by non-owner fails
- [ ] Token URI returns correct format
- [ ] hasProfile returns correct status

---

## Sprint 1B: Reputation & Tipping (Days 6-7)

**Dates**: October 13-14, 2025

### TipVault.sol

**Purpose**: Enable users to tip each other with ETH or ERC20 tokens, with memo support.

**Key Functions:**

```solidity
// Tip user with ETH
function tip(address to, string calldata memo) external payable

// Tip user with ERC20
function tipToken(address to, address token, uint256 amount, string calldata memo) external

// Get total tips received by user
function getTipsReceived(address user) external view returns (uint256)

// Get total tips sent by user
function getTipsSent(address user) external view returns (uint256)

// Withdraw accumulated tips (optional - or instant transfer)
function withdraw() external

// Emergency pause
function pause() external onlyOwner
function unpause() external onlyOwner
```

**Events:**

```solidity
event TipSent(
    address indexed from,
    address indexed to,
    address indexed token, // address(0) for ETH
    uint256 amount,
    string memo,
    uint256 timestamp
);
event TipWithdrawn(address indexed user, uint256 amount);
```

**Requirements:**

- [ ] Support native ETH tipping
- [ ] Support ERC20 token tipping
- [ ] Emit detailed events for indexing
- [ ] Prevent tipping yourself
- [ ] Memo field for context (max 280 chars)
- [ ] Optional: accumulated balance or instant transfer
- [ ] Gas-optimized
- [ ] Pausable in emergencies

**Test Cases:**

- [ ] Tip with ETH succeeds
- [ ] Tip with ERC20 succeeds (approve + tip)
- [ ] Self-tipping reverts
- [ ] Zero amount tip reverts
- [ ] Event emitted with correct data
- [ ] Tip counters increment correctly
- [ ] Memo stored correctly
- [ ] Pause functionality works
- [ ] Gas benchmarking

---

### ReputationManager.sol

**Purpose**: Issue and manage reputation badges (SBTs) based on onchain activity.

**Key Functions:**

```solidity
// Issue a badge to user
function issueBadge(address to, string calldata badgeType) external onlyMinter

// Batch issue badges
function issueBadgeBatch(address[] calldata recipients, string calldata badgeType) external onlyMinter

// Get all badges for a user
function getBadges(address user) external view returns (string[] memory)

// Check if user has specific badge
function hasBadge(address user, string calldata badgeType) external view returns (bool)

// Get badge count for user
function getBadgeCount(address user) external view returns (uint256)

// Grant minter role
function grantMinterRole(address minter) external onlyOwner

// Revoke minter role
function revokeMinterRole(address minter) external onlyOwner
```

**Events:**

```solidity
event BadgeMinted(
    address indexed to,
    string badgeType,
    uint256 indexed badgeId,
    uint256 timestamp
);
event MinterRoleGranted(address indexed minter);
event MinterRoleRevoked(address indexed minter);
```

**Badge Types (MVP):**

- `BRONZE_PERSONA` - New user
- `SILVER_PERSONA` - Active user (10+ tips or activities)
- `GOLD_PERSONA` - Verified user (50+ tips or activities)
- `DIAMOND_PERSONA` - Highly trusted (100+ tips or activities)
- `EARLY_ADOPTER` - First 1000 users
- `GENEROUS_TIPPER` - Sent 10+ tips
- `POPULAR_CREATOR` - Received 10+ tips

**Requirements:**

- [ ] Badges are non-transferable (SBT)
- [ ] User can have multiple badges
- [ ] Only minter role can issue badges
- [ ] Owner can manage minter roles
- [ ] Badge issuance is permanent (no revocation in MVP)
- [ ] Gas-efficient storage

**Test Cases:**

- [ ] Issue single badge successfully
- [ ] Issue batch badges successfully
- [ ] Non-minter cannot issue badges
- [ ] Owner can grant minter role
- [ ] Owner can revoke minter role
- [ ] getBadges returns correct array
- [ ] hasBadge returns correct boolean
- [ ] Badge count increments correctly
- [ ] Gas cost for batch operations

---

## Sprint 1C: Deployment (End of Day 7)

**Date**: October 14, 2025 (Evening)

### Deployment Script (Deploy.s.sol)

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/HandleRegistry.sol";
import "../src/ProfileSBT.sol";
import "../src/TipVault.sol";
import "../src/ReputationManager.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Deploy HandleRegistry
        HandleRegistry handleRegistry = new HandleRegistry();
        console.log("HandleRegistry deployed to:", address(handleRegistry));

        // Deploy ProfileSBT
        ProfileSBT profileSBT = new ProfileSBT();
        console.log("ProfileSBT deployed to:", address(profileSBT));

        // Deploy TipVault
        TipVault tipVault = new TipVault();
        console.log("TipVault deployed to:", address(tipVault));

        // Deploy ReputationManager
        ReputationManager reputationManager = new ReputationManager();
        console.log("ReputationManager deployed to:", address(reputationManager));

        vm.stopBroadcast();

        // Write addresses to file for other services
        // (implement file writing logic)
    }
}
```

### Deployment Checklist

- [ ] Test deployment on local Anvil chain first

  ```bash
  anvil
  forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
  ```

- [ ] Deploy to Base Sepolia testnet

  ```bash
  forge script script/Deploy.s.sol --rpc-url $BASE_TESTNET_RPC_URL --broadcast --verify
  ```

- [ ] Verify all contracts on BaseScan

  ```bash
  forge verify-contract <CONTRACT_ADDRESS> <CONTRACT_NAME> --chain-id 84532
  ```

- [ ] Document contract addresses in `DEPLOYED_CONTRACTS.md`

- [ ] Test each contract function on testnet:

  - [ ] Claim a test handle
  - [ ] Mint a test profile
  - [ ] Send a test tip
  - [ ] Issue a test badge

- [ ] Grant minter role to relayer address (for ReputationManager)

- [ ] Update `.env` files with deployed addresses

- [ ] Create contract ABIs JSON for frontend/backend
  ```bash
  forge inspect HandleRegistry abi > ../frontend/abis/HandleRegistry.json
  forge inspect ProfileSBT abi > ../frontend/abis/ProfileSBT.json
  forge inspect TipVault abi > ../frontend/abis/TipVault.json
  forge inspect ReputationManager abi > ../frontend/abis/ReputationManager.json
  ```

---

## Security Checklist

### Common Vulnerabilities

- [ ] Reentrancy protection (use OpenZeppelin ReentrancyGuard if needed)
- [ ] Integer overflow/underflow (Solidity 0.8+ has built-in protection)
- [ ] Access control properly implemented (OpenZeppelin AccessControl)
- [ ] Input validation (handle length, character restrictions)
- [ ] Gas limit considerations (no unbounded loops)

### Best Practices

- [ ] Events emitted for all state changes
- [ ] Use `indexed` for filterable event parameters
- [ ] Clear error messages using `require` or custom errors
- [ ] Follow checks-effects-interactions pattern
- [ ] Immutable variables where applicable
- [ ] Proper use of `view` and `pure` modifiers

### Testing Standards

- [ ] Unit test coverage > 95%
- [ ] Integration tests for cross-contract interactions
- [ ] Fuzz testing for input validation
- [ ] Gas snapshot tests
  ```bash
  forge snapshot
  ```

---

## Gas Optimization Targets

| Function         | Target Gas | Notes              |
| ---------------- | ---------- | ------------------ |
| claimHandle      | < 100k     | One-time per user  |
| mintProfile      | < 80k      | One-time per user  |
| tip (ETH)        | < 50k      | Frequent operation |
| tipToken (ERC20) | < 70k      | Frequent operation |
| issueBadge       | < 60k      | Admin operation    |

---

## Documentation Deliverables

- [ ] NatSpec comments for all public functions
- [ ] Contract architecture diagram
- [ ] Function call flow diagrams
- [ ] Gas cost report
- [ ] Test coverage report
  ```bash
  forge coverage --report lcov
  ```
- [ ] `CONTRACTS.md` with contract addresses and ABIs

---

## Testing Commands

```bash
# Compile contracts
forge build

# Run all tests
forge test

# Run tests with verbosity
forge test -vvv

# Run specific test file
forge test --match-path test/HandleRegistry.t.sol

# Run specific test function
forge test --match-test testClaimHandle

# Generate coverage report
forge coverage

# Gas snapshot
forge snapshot

# Format code
forge fmt
```

---

## Handoff to Phase 2

**Requirements for Backend Team:**

- [ ] All contract addresses documented
- [ ] ABIs exported to JSON files
- [ ] Contract events documented with parameter details
- [ ] Test transactions executed on testnet
- [ ] Etherscan verification complete (for easy ABI access)

**Handoff Artifacts:**

- `DEPLOYED_CONTRACTS.md` with all addresses
- `abis/*.json` files
- Event schema documentation
- Example transaction hashes for each function

---

**Phase Owner**: Smart Contract Lead  
**Last Updated**: October 8, 2025
