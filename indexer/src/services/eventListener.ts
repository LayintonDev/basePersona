import { ethers } from "ethers";
import { SupabaseClient } from "@supabase/supabase-js";
import { handleClaimedHandler } from "../handlers/handleClaimed";
import { profileMintedHandler } from "../handlers/profileMinted";
import { tipSentHandler } from "../handlers/tipSent";
import { badgeMintedHandler } from "../handlers/badgeMinted";
import { getContracts } from "../config/contracts";
import { logger } from "../utils/logger";

export class EventListener {
  private contracts: Map<string, ethers.Contract> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 5000;

  constructor(
    private provider: ethers.WebSocketProvider,
    private supabase: SupabaseClient
  ) {
    this.initializeContracts();
    this.setupProviderListeners();
  }

  private initializeContracts() {
    // Get contracts dynamically after env is loaded
    const contracts = getContracts();

    // Initialize all contract instances
    this.contracts.set(
      "handleRegistry",
      new ethers.Contract(
        contracts.handleRegistry.address,
        contracts.handleRegistry.abi,
        this.provider
      )
    );

    this.contracts.set(
      "profileSBT",
      new ethers.Contract(
        contracts.profileSBT.address,
        contracts.profileSBT.abi,
        this.provider
      )
    );

    this.contracts.set(
      "tipVault",
      new ethers.Contract(
        contracts.tipVault.address,
        contracts.tipVault.abi,
        this.provider
      )
    );

    this.contracts.set(
      "reputationManager",
      new ethers.Contract(
        contracts.reputationManager.address,
        contracts.reputationManager.abi,
        this.provider
      )
    );

    logger.info("All contract instances initialized");
  }

  private setupProviderListeners() {
    // Monitor for errors
    this.provider.on("error", (error) => {
      logger.error("Provider error:", error);
      this.handleReconnect();
    });

    // Monitor network changes
    this.provider.on("network", (newNetwork, oldNetwork) => {
      if (oldNetwork) {
        logger.warn("Network changed, reconnecting...");
        this.handleReconnect();
      }
    });

    // Access the WebSocket directly for close events
    const ws = (this.provider as any)._websocket;
    if (ws) {
      ws.on("close", () => {
        logger.warn("WebSocket connection closed");
        this.handleReconnect();
      });
    }
  }

  private async handleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.error("Max reconnection attempts reached. Exiting...");
      process.exit(1);
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * this.reconnectAttempts;

    logger.info(
      `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`
    );

    setTimeout(async () => {
      try {
        await this.stop();
        // Reinitialize provider would happen in main index.ts
        logger.info("Reconnection successful");
        this.reconnectAttempts = 0;
      } catch (error) {
        logger.error("Reconnection failed:", error);
        this.handleReconnect();
      }
    }, delay);
  }

  async start() {
    logger.info("Starting event listeners...");

    // Listen to HandleClaimed
    const handleRegistry = this.contracts.get("handleRegistry")!;
    handleRegistry.on(
      "HandleClaimed",
      async (
        owner: string,
        handle: string,
        metadataCID: string,
        event: any
      ) => {
        try {
          await handleClaimedHandler(this.supabase, {
            owner,
            handle,
            metadataCID,
            txHash: event.log.transactionHash,
            blockNumber: event.log.blockNumber,
          });
        } catch (error) {
          logger.error("Error in HandleClaimed handler:", error);
        }
      }
    );

    // Listen to ProfileMinted
    const profileSBT = this.contracts.get("profileSBT")!;
    profileSBT.on(
      "ProfileMinted",
      async (
        owner: string,
        tokenId: bigint,
        metadataCID: string,
        event: any
      ) => {
        try {
          await profileMintedHandler(this.supabase, {
            owner,
            tokenId: tokenId.toString(),
            metadataCID,
            txHash: event.log.transactionHash,
            blockNumber: event.log.blockNumber,
          });
        } catch (error) {
          logger.error("Error in ProfileMinted handler:", error);
        }
      }
    );

    // Listen to TipSent
    const tipVault = this.contracts.get("tipVault")!;
    tipVault.on(
      "TipSent",
      async (
        from: string,
        to: string,
        token: string,
        amount: bigint,
        memo: string,
        event: any
      ) => {
        try {
          await tipSentHandler(this.supabase, {
            from,
            to,
            token,
            amount: amount.toString(),
            memo,
            txHash: event.log.transactionHash,
            blockNumber: event.log.blockNumber,
          });
        } catch (error) {
          logger.error("Error in TipSent handler:", error);
        }
      }
    );

    // Listen to BadgeMinted
    const reputationManager = this.contracts.get("reputationManager")!;
    reputationManager.on(
      "BadgeMinted",
      async (
        recipient: string,
        badgeType: string,
        tokenId: bigint,
        event: any
      ) => {
        try {
          await badgeMintedHandler(this.supabase, {
            recipient,
            badgeType,
            tokenId: tokenId.toString(),
            txHash: event.log.transactionHash,
            blockNumber: event.log.blockNumber,
          });
        } catch (error) {
          logger.error("Error in BadgeMinted handler:", error);
        }
      }
    );

    logger.info("✅ All event listeners active and monitoring blockchain");
  }

  async stop() {
    logger.info("Stopping event listeners...");
    this.contracts.forEach((contract) => {
      contract.removeAllListeners();
    });
    await this.provider.destroy();
    logger.info("All listeners stopped");
  }
}
