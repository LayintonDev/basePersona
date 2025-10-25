// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/HandleRegistry.sol";
import "../src/ProfileSBT.sol";
import "../src/TipVault.sol";
import "../src/ReputationManager.sol";

contract TestIndexerScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address deployer = vm.addr(deployerPrivateKey);

        // Load contract addresses
        address handleRegistryAddr = vm.envAddress("HANDLE_REGISTRY_ADDRESS");
        address profileSBTAddr = vm.envAddress("PROFILE_SBT_ADDRESS");
        address tipVaultAddr = vm.envAddress("TIP_VAULT_ADDRESS");
        address reputationManagerAddr = vm.envAddress("REPUTATION_MANAGER_ADDRESS");

        vm.startBroadcast(deployerPrivateKey);

        console.log("\n=== Testing Indexer with Real Transactions ===");
        console.log("Test wallet:", deployer);

        // Test 1: Claim Handle
        console.log("\n1. Testing HandleClaimed event...");
        HandleRegistry registry = HandleRegistry(handleRegistryAddr);

        string memory testHandle = string(abi.encodePacked("testuser", vm.toString(block.timestamp)));
        registry.claimHandle(testHandle, "QmTestMetadata123");
        console.log("   Handle claimed:", testHandle);

        // Test 2: Mint Profile SBT
        console.log("\n2. Testing ProfileMinted event...");
        ProfileSBT profileSBT = ProfileSBT(profileSBTAddr);
        uint256 tokenId = profileSBT.mintProfile(deployer, "QmProfileMetadata456");
        console.log("   Profile minted with tokenId:", tokenId);

        // Test 3: Send Tip (ETH)
        console.log("\n3. Testing TipSent event (ETH)...");
        TipVault tipVault = TipVault(payable(tipVaultAddr));
        tipVault.tip{value: 0.001 ether}(
            deployer, // tip to self for testing
            address(0), // ETH
            0.001 ether,
            "Test tip from indexer verification!"
        );
        console.log("   Tip sent: 0.001 ETH");

        // Test 4: Issue Badge
        console.log("\n4. Testing BadgeMinted event...");
        ReputationManager repManager = ReputationManager(reputationManagerAddr);
        repManager.issueBadge(deployer, "BRONZE");
        console.log("   Badge issued: BRONZE");

        vm.stopBroadcast();

        console.log("\n=== All Test Transactions Sent ===");
        console.log("\nCheck your indexer logs for:");
        console.log("- Processing HandleClaimed:", testHandle);
        console.log("- Processing ProfileMinted: tokenId =", tokenId);
        console.log("- Processing TipSent: 0.001 ETH");
        console.log("- Processing BadgeMinted: BRONZE");
        console.log("\nCheck Supabase tables for new entries!");
    }
}
