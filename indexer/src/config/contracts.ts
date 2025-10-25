import HandleRegistryABI from "../../../basepersona/abis/HandleRegistry.json";
import ProfileSBTABI from "../../../basepersona/abis/ProfileSBT.json";
import TipVaultABI from "../../../basepersona/abis/TipVault.json";
import ReputationManagerABI from "../../../basepersona/abis/ReputationManager.json";

export interface ContractConfig {
  address: string;
  abi: any[];
}

// Export a function that gets contracts dynamically after env is loaded
export function getContracts() {
  return {
    handleRegistry: {
      address: process.env.HANDLE_REGISTRY_ADDRESS || "",
      abi: HandleRegistryABI.abi, // Extract .abi property
    },
    profileSBT: {
      address: process.env.PROFILE_SBT_ADDRESS || "",
      abi: ProfileSBTABI.abi, // Extract .abi property
    },
    tipVault: {
      address: process.env.TIP_VAULT_ADDRESS || "",
      abi: TipVaultABI.abi, // Extract .abi property
    },
    reputationManager: {
      address: process.env.REPUTATION_MANAGER_ADDRESS || "",
      abi: ReputationManagerABI.abi, // Extract .abi property
    },
  };
}

export function validateContractAddresses(): void {
  const contracts = getContracts();
  const missing: string[] = [];

  if (!contracts.handleRegistry.address)
    missing.push("HANDLE_REGISTRY_ADDRESS");
  if (!contracts.profileSBT.address) missing.push("PROFILE_SBT_ADDRESS");
  if (!contracts.tipVault.address) missing.push("TIP_VAULT_ADDRESS");
  if (!contracts.reputationManager.address)
    missing.push("REPUTATION_MANAGER_ADDRESS");

  if (missing.length > 0) {
    throw new Error(
      `Missing required contract addresses: ${missing.join(", ")}`
    );
  }
}
