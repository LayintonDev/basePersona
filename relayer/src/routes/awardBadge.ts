import { Router, Request, Response } from "express";
import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { TransactionService } from "../services/transactionService";
import { validateSignature } from "../middleware/validateSignature";
import { rateLimitMiddleware } from "../middleware/rateLimit";

const router = Router();
let txService: TransactionService;

export function initializeAwardBadgeRouter(
  transactionService: TransactionService
) {
  txService = transactionService;
  return router;
}

interface AwardBadgeRequest {
  userAddress: string;
  badgeId: number;
  signature: string;
  timestamp: number;
}

/**
 * POST /v1/relayer/award-badge
 * Awards a badge to a user (gasless)
 * Middleware: rateLimitMiddleware, validateSignature
 */
router.post(
  "/",
  rateLimitMiddleware,
  validateSignature,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { userAddress, badgeId }: AwardBadgeRequest = req.body;

      logger.info(
        `🏅 Gasless award badge request: ${userAddress} → Badge #${badgeId}`
      );

      // Validate user address
      if (!ethers.isAddress(userAddress)) {
        res.status(400).json({
          success: false,
          error: "Invalid user address",
        });
        return;
      }

      // Validate badge ID
      if (!Number.isInteger(badgeId) || badgeId < 0 || badgeId > 100) {
        res.status(400).json({
          success: false,
          error: "Badge ID must be an integer between 0 and 100",
        });
        return;
      }

      // Execute award badge transaction
      const result = await txService.awardBadge(userAddress, badgeId);

      logger.info(
        `✅ Badge awarded successfully: ${result.txHash} (${result.status})`
      );

      res.status(200).json({
        success: true,
        txHash: result.txHash,
        status: result.status,
        explorer: `https://sepolia.basescan.org/tx/${result.txHash}`,
        message: `Badge #${badgeId} awarded to ${userAddress}`,
      });
    } catch (error: any) {
      logger.error("❌ Award badge error:", error);

      res.status(500).json({
        success: false,
        error: error.message || "Failed to award badge",
      });
    }
  }
);

export default router;
