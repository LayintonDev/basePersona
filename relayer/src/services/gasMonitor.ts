import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { InsufficientFundsError } from "../utils/errors";

const MIN_BALANCE_ETH = parseFloat(process.env.MIN_BALANCE_ETH || "0.01");
const LOW_BALANCE_THRESHOLD_ETH = parseFloat(
  process.env.LOW_BALANCE_THRESHOLD_ETH || "0.05"
);

export class GasMonitor {
  private provider: ethers.JsonRpcProvider;
  private walletAddress: string;
  private lastCheckTime: number = 0;
  private checkIntervalMs: number = 60000; // Check every minute

  constructor(provider: ethers.JsonRpcProvider, walletAddress: string) {
    this.provider = provider;
    this.walletAddress = walletAddress;
  }

  async checkBalance(): Promise<{
    balance: bigint;
    balanceETH: string;
    isLow: boolean;
    isCritical: boolean;
  }> {
    const balance = await this.provider.getBalance(this.walletAddress);
    const balanceETH = ethers.formatEther(balance);
    const balanceFloat = parseFloat(balanceETH);

    const isLow = balanceFloat < LOW_BALANCE_THRESHOLD_ETH;
    const isCritical = balanceFloat < MIN_BALANCE_ETH;

    if (isCritical) {
      logger.error("CRITICAL: Relayer balance critically low!", {
        balance: balanceETH,
        address: this.walletAddress,
        threshold: MIN_BALANCE_ETH,
      });
    } else if (isLow) {
      logger.warn("WARNING: Relayer balance is low", {
        balance: balanceETH,
        address: this.walletAddress,
        threshold: LOW_BALANCE_THRESHOLD_ETH,
      });
    }

    return {
      balance,
      balanceETH,
      isLow,
      isCritical,
    };
  }

  async ensureSufficientBalance(): Promise<void> {
    const now = Date.now();

    // Only check every minute to avoid too many RPC calls
    if (now - this.lastCheckTime < this.checkIntervalMs) {
      return;
    }

    this.lastCheckTime = now;

    const { balanceETH, isCritical } = await this.checkBalance();

    if (isCritical) {
      throw new InsufficientFundsError(
        `Relayer out of funds. Current balance: ${balanceETH} ETH. Please fund the relayer wallet: ${this.walletAddress}`
      );
    }
  }

  async startMonitoring(intervalMs: number = 300000): Promise<void> {
    logger.info("Starting gas monitor", {
      address: this.walletAddress,
      checkInterval: `${intervalMs / 1000}s`,
      minBalance: `${MIN_BALANCE_ETH} ETH`,
      lowBalanceThreshold: `${LOW_BALANCE_THRESHOLD_ETH} ETH`,
    });

    // Initial check
    await this.checkBalance();

    // Periodic checks
    setInterval(async () => {
      try {
        await this.checkBalance();
      } catch (error: any) {
        logger.error("Error checking balance", { error: error.message });
      }
    }, intervalMs);
  }
}
