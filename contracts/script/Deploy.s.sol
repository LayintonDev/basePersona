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

        console.log("Deploying BasePersona contracts to Base Sepolia...");
        console.log("Deployer address:", vm.addr(deployerPrivateKey));

        // Deploy contracts
        HandleRegistry handleRegistry = new HandleRegistry();
        console.log("HandleRegistry deployed to:", address(handleRegistry));

        ProfileSBT profileSBT = new ProfileSBT();
        console.log("ProfileSBT deployed to:", address(profileSBT));

        TipVault tipVault = new TipVault();
        console.log("TipVault deployed to:", address(tipVault));

        ReputationManager reputationManager = new ReputationManager();
        console.log("ReputationManager deployed to:", address(reputationManager));

        vm.stopBroadcast();

        console.log("\n=== Deployment Summary ===");
        console.log("HandleRegistry:", address(handleRegistry));
        console.log("ProfileSBT:", address(profileSBT));
        console.log("TipVault:", address(tipVault));
        console.log("ReputationManager:", address(reputationManager));
        console.log("\n=== Copy these to indexer/.env ===");
        console.log("HANDLE_REGISTRY_ADDRESS=", address(handleRegistry));
        console.log("PROFILE_SBT_ADDRESS=", address(profileSBT));
        console.log("TIP_VAULT_ADDRESS=", address(tipVault));
        console.log("REPUTATION_MANAGER_ADDRESS=", address(reputationManager));

        console.log("\n=== Deployment complete! Copy addresses to your .env files. ===");
    }
}
