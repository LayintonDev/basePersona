import dotenv from "dotenv";
import path from "path";
import { ethers } from "ethers";
import { logger } from "./utils/logger";
import { initializeSupabase } from "./db/client";
import { EventListener } from "./services/eventListener";
import { validateContractAddresses } from "./config/contracts";

// Load environment variables with explicit path
const envPath = path.resolve(process.cwd(), ".env");
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error("Error loading .env file:", result.error);
} else {
  console.log("✅ Environment loaded from:", envPath);
  console.log("Contract addresses loaded:", {
    handleRegistry:
      process.env.HANDLE_REGISTRY_ADDRESS?.substring(0, 10) + "...",
    profileSBT: process.env.PROFILE_SBT_ADDRESS?.substring(0, 10) + "...",
    tipVault: process.env.TIP_VAULT_ADDRESS?.substring(0, 10) + "...",
    reputationManager:
      process.env.REPUTATION_MANAGER_ADDRESS?.substring(0, 10) + "...",
  });
}

async function main() {
  logger.info("🚀 Starting BasePersona Indexer...");

  try {
    // Validate required environment variables
    if (!process.env.BASE_WS_URL) {
      throw new Error("Missing BASE_WS_URL environment variable");
    }

    // Validate contract addresses
    validateContractAddresses();

    // Initialize Supabase
    const supabase = initializeSupabase();
    logger.info("✅ Supabase client initialized");

    // Initialize WebSocket provider
    const provider = new ethers.WebSocketProvider(process.env.BASE_WS_URL);
    logger.info("✅ WebSocket provider connected to Base");

    // Get current block number
    const blockNumber = await provider.getBlockNumber();
    logger.info(`Current block number: ${blockNumber}`);

    // Start event listener
    const eventListener = new EventListener(provider, supabase);
    await eventListener.start();

    logger.info("✅ Indexer is now running and listening for events...");

    // Graceful shutdown
    const shutdown = async () => {
      logger.info("Shutting down indexer...");
      await eventListener.stop();
      process.exit(0);
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    logger.error("Fatal error during startup:", error);
    process.exit(1);
  }
}

main().catch((error) => {
  logger.error("Unhandled error in main:", error);
  process.exit(1);
});
