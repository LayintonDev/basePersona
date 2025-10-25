import { Router, Request, Response } from "express";
import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { TransactionService } from "../services/transactionService";
import { validateSignature } from "../middleware/validateSignature";
import { rateLimitMiddleware } from "../middleware/rateLimit";

const router = Router();
let txService: TransactionService;

export function initializeUpdateReputationRouter(
  transactionService: TransactionService
) {
  txService = transactionService;
  return router;
}

interface UpdateReputationRequest {
  userAddress: string;
  change: number; // Can be positive or negative
  reason: string;
  signature: string;
  timestamp: number;
}

/**
 * POST /v1/relayer/update-reputation
 * Updates a user's reputation score (gasless)
 * Middleware: rateLimitMiddleware, validateSignature
 */
router.post(
  "/",
  rateLimitMiddleware,
  validateSignature,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { userAddress, change, reason }: UpdateReputationRequest = req.body;

      logger.info(
        `📊 Gasless reputation update request: ${userAddress} → ${
          change > 0 ? "+" : ""
        }${change}`
      );

      // Validate user address
      if (!ethers.isAddress(userAddress)) {
        res.status(400).json({
          success: false,
          error: "Invalid user address",
        });
        return;
      }

      // Validate reputation change
      if (!Number.isInteger(change)) {
        res.status(400).json({
          success: false,
          error: "Reputation change must be an integer",
        });
        return;
      }

      if (Math.abs(change) > 100) {
        res.status(400).json({
          success: false,
          error: "Reputation change must be between -100 and +100",
        });
        return;
      }

      // Validate reason
      if (!reason || reason.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: "Reason cannot be empty",
        });
        return;
      }

      if (reason.length > 200) {
        res.status(400).json({
          success: false,
          error: "Reason must be 200 characters or less",
        });
        return;
      }

      // Execute reputation update transaction
      const result = await txService.updateReputation(
        userAddress,
        change,
        reason
      );

      logger.info(
        `✅ Reputation updated successfully: ${result.txHash} (${result.status})`
      );

      res.status(200).json({
        success: true,
        txHash: result.txHash,
        status: result.status,
        explorer: `https://sepolia.basescan.org/tx/${result.txHash}`,
        message: `Reputation ${
          change > 0 ? "increased" : "decreased"
        } by ${Math.abs(change)} for ${userAddress}`,
      });
    } catch (error: any) {
      logger.error("❌ Update reputation error:", error);

      res.status(500).json({
        success: false,
        error: error.message || "Failed to update reputation",
      });
    }
  }
);

export default router;
