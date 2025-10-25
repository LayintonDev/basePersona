import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { TransactionError, InsufficientFundsError } from "../utils/errors";
import { GasMonitor } from "./gasMonitor";

// Minimal ABI for HandleRegistry.claimHandle
const HANDLE_REGISTRY_ABI = [
  "function claimHandle(string handle, string metadataCID) external",
  "function isHandleAvailable(string handle) external view returns (bool)",
  "function ownerHandle(address owner) external view returns (string)",
];

// Minimal ABI for ProfileSBT.mintProfile
const PROFILE_SBT_ABI = [
  "function mintProfile(address to, string metadataCID) external",
  "function hasProfile(address owner) external view returns (bool)",
  "function tokenOfOwner(address owner) external view returns (uint256)",
];

// Minimal ABI for TipVault.sendTip
const TIP_VAULT_ABI = [
  "function sendTip(address recipient, string message) external payable",
  "function getTotalTips(address user) external view returns (uint256)",
  "function getTipCount(address user) external view returns (uint256)",
];

// Minimal ABI for ReputationManager
const REPUTATION_MANAGER_ABI = [
  "function awardBadge(address user, uint256 badgeId) external",
  "function updateReputation(address user, int256 change, string reason) external",
  "function getReputation(address user) external view returns (uint256)",
  "function hasBadge(address user, uint256 badgeId) external view returns (bool)",
];

export class TransactionService {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private handleRegistry: ethers.Contract;
  private profileSBT?: ethers.Contract;
  private tipVault?: ethers.Contract;
  private reputationManager?: ethers.Contract;
  private gasMonitor: GasMonitor;

  constructor() {
    const rpcUrl = process.env.BASE_RPC_URL;
    const privateKey = process.env.RELAYER_PRIVATE_KEY;
    const handleRegistryAddress = process.env.HANDLE_REGISTRY_ADDRESS;
    const profileSBTAddress = process.env.PROFILE_SBT_ADDRESS;
    const tipVaultAddress = process.env.TIP_VAULT_ADDRESS;
    const reputationManagerAddress = process.env.REPUTATION_MANAGER_ADDRESS;

    if (!rpcUrl || !privateKey || !handleRegistryAddress) {
      throw new Error(
        "Missing required env vars: BASE_RPC_URL, RELAYER_PRIVATE_KEY, HANDLE_REGISTRY_ADDRESS"
      );
    }

    this.provider = new ethers.JsonRpcProvider(rpcUrl);
    this.wallet = new ethers.Wallet(privateKey, this.provider);

    this.handleRegistry = new ethers.Contract(
      handleRegistryAddress,
      HANDLE_REGISTRY_ABI,
      this.wallet
    );

    // Initialize ProfileSBT contract if address provided
    if (profileSBTAddress) {
      this.profileSBT = new ethers.Contract(
        profileSBTAddress,
        PROFILE_SBT_ABI,
        this.wallet
      );
    }

    // Initialize TipVault contract if address provided
    if (tipVaultAddress) {
      this.tipVault = new ethers.Contract(
        tipVaultAddress,
        TIP_VAULT_ABI,
        this.wallet
      );
    }

    // Initialize ReputationManager contract if address provided
    if (reputationManagerAddress) {
      this.reputationManager = new ethers.Contract(
        reputationManagerAddress,
        REPUTATION_MANAGER_ABI,
        this.wallet
      );
    }

    this.gasMonitor = new GasMonitor(this.provider, this.wallet.address);

    logger.info("TransactionService initialized", {
      relayerAddress: this.wallet.address,
      handleRegistryAddress,
      profileSBTAddress: profileSBTAddress || "not configured",
      tipVaultAddress: tipVaultAddress || "not configured",
      reputationManagerAddress: reputationManagerAddress || "not configured",
      network: "Base Sepolia",
    });
  }

  async startMonitoring(): Promise<void> {
    await this.gasMonitor.startMonitoring();
  }

  async getBalance(): Promise<{
    balance: bigint;
    balanceETH: string;
    isLow: boolean;
    isCritical: boolean;
  }> {
    return this.gasMonitor.checkBalance();
  }

  async isHandleAvailable(handle: string): Promise<boolean> {
    try {
      return await this.handleRegistry.isHandleAvailable(handle.toLowerCase());
    } catch (error: any) {
      logger.error("Error checking handle availability", {
        handle,
        error: error.message,
      });
      throw new TransactionError("Failed to check handle availability");
    }
  }

  async getUserHandle(address: string): Promise<string> {
    try {
      return await this.handleRegistry.ownerHandle(address);
    } catch (error: any) {
      logger.error("Error getting user handle", {
        address,
        error: error.message,
      });
      return "";
    }
  }

  async claimHandle(
    userAddress: string,
    handle: string,
    metadataCID: string
  ): Promise<{
    txHash: string;
    status: string;
  }> {
    try {
      // Check gas balance before transaction
      await this.gasMonitor.ensureSufficientBalance();

      // Check if handle is available
      const isAvailable = await this.isHandleAvailable(handle);
      if (!isAvailable) {
        throw new TransactionError(
          `Handle "${handle}" is not available. Please choose a different handle.`
        );
      }

      // Check if user already has a handle
      const existingHandle = await this.getUserHandle(userAddress);
      if (existingHandle && existingHandle !== "") {
        logger.warn("User already has a handle", {
          userAddress,
          existingHandle,
          attemptedHandle: handle,
        });
        // Allow re-claiming (contract will handle the update)
      }

      logger.info("Submitting claim transaction", {
        userAddress,
        handle,
        metadataCID,
        relayer: this.wallet.address,
      });

      // Execute transaction
      const tx = await this.handleRegistry.claimHandle(handle, metadataCID, {
        gasLimit: 200000, // Set reasonable gas limit
      });

      logger.info("Transaction submitted", {
        txHash: tx.hash,
        handle,
        userAddress,
      });

      // Don't wait for confirmation (return immediately)
      // The indexer will pick up the event when it's confirmed
      return {
        txHash: tx.hash,
        status: "pending",
      };
    } catch (error: any) {
      logger.error("Transaction failed", {
        error: error.message,
        code: error.code,
        userAddress,
        handle,
      });

      // Handle specific error cases
      if (error.code === "INSUFFICIENT_FUNDS") {
        throw new InsufficientFundsError(
          "Relayer wallet has insufficient funds"
        );
      }

      if (error.message?.includes("not available")) {
        throw new TransactionError(error.message);
      }

      throw new TransactionError(
        `Failed to claim handle: ${error.message || "Unknown error"}`
      );
    }
  }

  /**
   * Mint a ProfileSBT for a user (gasless)
   */
  async mintProfile(
    userAddress: string,
    metadataCID: string
  ): Promise<{ txHash: string; status: string }> {
    if (!this.profileSBT) {
      throw new TransactionError(
        "ProfileSBT contract not configured. Add PROFILE_SBT_ADDRESS to .env"
      );
    }

    try {
      // Check if already has profile
      const hasProfile = await this.profileSBT.hasProfile(userAddress);
      if (hasProfile) {
        logger.warn("User already has profile", {
          userAddress,
          attemptedMint: true,
        });
        throw new TransactionError("User already has a profile");
      }

      logger.info("Submitting mint profile transaction", {
        userAddress,
        metadataCID,
        relayer: this.wallet.address,
      });

      // Execute transaction
      const tx = await this.profileSBT.mintProfile(userAddress, metadataCID, {
        gasLimit: 250000, // ProfileSBT minting may need more gas
      });

      logger.info("Profile mint transaction submitted", {
        txHash: tx.hash,
        userAddress,
      });

      // Return immediately (indexer will pick up the event)
      return {
        txHash: tx.hash,
        status: "pending",
      };
    } catch (error: any) {
      logger.error("Profile mint transaction failed", {
        error: error.message,
        code: error.code,
        userAddress,
      });

      // Handle specific error cases
      if (error.code === "INSUFFICIENT_FUNDS") {
        throw new InsufficientFundsError(
          "Relayer wallet has insufficient funds"
        );
      }

      if (error.message?.includes("ProfileAlreadyExists")) {
        throw new TransactionError("User already has a profile");
      }

      throw new TransactionError(
        `Failed to mint profile: ${error.message || "Unknown error"}`
      );
    }
  }

  /**
   * Send a tip to a recipient (gasless for sender)
   */
  async sendTip(
    recipient: string,
    amount: string,
    message: string
  ): Promise<{ txHash: string; status: string }> {
    try {
      if (!this.tipVault) {
        throw new TransactionError("TipVault contract not configured");
      }

      // Validate recipient address
      if (!ethers.isAddress(recipient)) {
        throw new TransactionError("Invalid recipient address");
      }

      // Parse amount (should be in ETH)
      const tipAmount = ethers.parseEther(amount);

      logger.info("Submitting tip transaction", {
        recipient,
        amount: amount + " ETH",
        message,
        relayer: this.wallet.address,
      });

      // Execute transaction with ETH value
      const tx = await this.tipVault.sendTip(recipient, message, {
        value: tipAmount,
        gasLimit: 150000,
      });

      logger.info("Tip transaction submitted", {
        txHash: tx.hash,
        recipient,
        amount,
      });

      return {
        txHash: tx.hash,
        status: "pending",
      };
    } catch (error: any) {
      logger.error("Tip transaction failed", {
        error: error.message,
        code: error.code,
        recipient,
        amount,
      });

      if (error.code === "INSUFFICIENT_FUNDS") {
        throw new InsufficientFundsError(
          "Relayer wallet has insufficient funds"
        );
      }

      throw new TransactionError(
        `Failed to send tip: ${error.message || "Unknown error"}`
      );
    }
  }

  /**
   * Award a badge to a user (gasless)
   */
  async awardBadge(
    userAddress: string,
    badgeId: number
  ): Promise<{ txHash: string; status: string }> {
    try {
      if (!this.reputationManager) {
        throw new TransactionError("ReputationManager contract not configured");
      }

      // Validate address
      if (!ethers.isAddress(userAddress)) {
        throw new TransactionError("Invalid user address");
      }

      // Check if user already has badge
      const hasBadge = await this.reputationManager.hasBadge(
        userAddress,
        badgeId
      );
      if (hasBadge) {
        logger.warn("User already has badge", {
          userAddress,
          badgeId,
        });
        throw new TransactionError("User already has this badge");
      }

      logger.info("Submitting award badge transaction", {
        userAddress,
        badgeId,
        relayer: this.wallet.address,
      });

      // Execute transaction
      const tx = await this.reputationManager.awardBadge(userAddress, badgeId, {
        gasLimit: 150000,
      });

      logger.info("Badge award transaction submitted", {
        txHash: tx.hash,
        userAddress,
        badgeId,
      });

      return {
        txHash: tx.hash,
        status: "pending",
      };
    } catch (error: any) {
      logger.error("Badge award transaction failed", {
        error: error.message,
        code: error.code,
        userAddress,
        badgeId,
      });

      if (error.code === "INSUFFICIENT_FUNDS") {
        throw new InsufficientFundsError(
          "Relayer wallet has insufficient funds"
        );
      }

      throw new TransactionError(
        `Failed to award badge: ${error.message || "Unknown error"}`
      );
    }
  }

  /**
   * Update user reputation score (gasless)
   */
  async updateReputation(
    userAddress: string,
    change: number,
    reason: string
  ): Promise<{ txHash: string; status: string }> {
    try {
      if (!this.reputationManager) {
        throw new TransactionError("ReputationManager contract not configured");
      }

      // Validate address
      if (!ethers.isAddress(userAddress)) {
        throw new TransactionError("Invalid user address");
      }

      logger.info("Submitting update reputation transaction", {
        userAddress,
        change,
        reason,
        relayer: this.wallet.address,
      });

      // Execute transaction
      const tx = await this.reputationManager.updateReputation(
        userAddress,
        change,
        reason,
        {
          gasLimit: 150000,
        }
      );

      logger.info("Reputation update transaction submitted", {
        txHash: tx.hash,
        userAddress,
        change,
      });

      return {
        txHash: tx.hash,
        status: "pending",
      };
    } catch (error: any) {
      logger.error("Reputation update transaction failed", {
        error: error.message,
        code: error.code,
        userAddress,
        change,
      });

      if (error.code === "INSUFFICIENT_FUNDS") {
        throw new InsufficientFundsError(
          "Relayer wallet has insufficient funds"
        );
      }

      throw new TransactionError(
        `Failed to update reputation: ${error.message || "Unknown error"}`
      );
    }
  }

  async estimateGasCost(): Promise<string> {
    try {
      const feeData = await this.provider.getFeeData();
      const gasLimit = 200000n;
      const gasPrice = feeData.gasPrice || 0n;
      const gasCost = gasLimit * gasPrice;

      return ethers.formatEther(gasCost);
    } catch (error: any) {
      logger.error("Error estimating gas cost", { error: error.message });
      return "0.001"; // Fallback estimate
    }
  }
}
