import { Router, Request, Response } from "express";
import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { TransactionService } from "../services/transactionService";
import { validateSignature } from "../middleware/validateSignature";
import { rateLimitMiddleware } from "../middleware/rateLimit";

const router = Router();
let txService: TransactionService;

export function initializeSendTipRouter(
  transactionService: TransactionService
) {
  txService = transactionService;
  return router;
}

interface SendTipRequest {
  recipient: string;
  amount: string; // ETH amount as string
  message: string;
  userAddress: string;
  signature: string;
  timestamp: number;
}

/**
 * POST /v1/relayer/send-tip
 * Sends a gasless tip from userAddress to recipient
 * Middleware: rateLimitMiddleware, validateSignature
 */
router.post(
  "/",
  rateLimitMiddleware,
  validateSignature,
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { recipient, amount, message, userAddress }: SendTipRequest =
        req.body;

      logger.info(
        `📨 Gasless tip request: ${userAddress} → ${recipient} (${amount} ETH)`
      );

      // Validate recipient address
      if (!ethers.isAddress(recipient)) {
        res.status(400).json({
          success: false,
          error: "Invalid recipient address",
        });
        return;
      }

      // Validate amount format and minimum
      try {
        const tipAmount = ethers.parseEther(amount);
        const minTip = ethers.parseEther("0.0001"); // 0.0001 ETH minimum

        if (tipAmount < minTip) {
          res.status(400).json({
            success: false,
            error: "Tip amount must be at least 0.0001 ETH",
          });
          return;
        }

        // Optional: Add maximum tip limit to prevent abuse
        const maxTip = ethers.parseEther("1.0"); // 1 ETH maximum
        if (tipAmount > maxTip) {
          res.status(400).json({
            success: false,
            error: "Tip amount must not exceed 1 ETH",
          });
          return;
        }
      } catch (error) {
        res.status(400).json({
          success: false,
          error: "Invalid amount format. Use ETH format (e.g., '0.01')",
        });
        return;
      }

      // Validate message length
      if (!message || message.trim().length === 0) {
        res.status(400).json({
          success: false,
          error: "Message cannot be empty",
        });
        return;
      }

      if (message.length > 280) {
        res.status(400).json({
          success: false,
          error: "Message must be 280 characters or less",
        });
        return;
      }

      // Execute tip transaction
      const result = await txService.sendTip(recipient, amount, message);

      logger.info(
        `✅ Tip sent successfully: ${result.txHash} (${result.status})`
      );

      res.status(200).json({
        success: true,
        txHash: result.txHash,
        status: result.status,
        explorer: `https://sepolia.basescan.org/tx/${result.txHash}`,
        message: `Tip of ${amount} ETH sent to ${recipient}`,
      });
    } catch (error: any) {
      logger.error("❌ Send tip error:", error);

      res.status(500).json({
        success: false,
        error: error.message || "Failed to send tip",
      });
    }
  }
);

export default router;
