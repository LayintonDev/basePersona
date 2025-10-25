import { Router } from "express";
import { validateSignature } from "../middleware/validateSignature";
import { rateLimitMiddleware } from "../middleware/rateLimit";
import { TransactionService } from "../services/transactionService";
import { logger } from "../utils/logger";

const router = Router();
let txService: TransactionService;

export function initializeMintProfileRouter(
  transactionService: TransactionService
) {
  txService = transactionService;
  return router;
}

/**
 * POST /v1/relayer/mint-profile
 *
 * Request body:
 * {
 *   "to": "0x...",
 *   "metadataCID": "data:application/json;base64,...",
 *   "timestamp": 1234567890,
 *   "nonce": "random-uuid",
 *   "signature": "0xabc..."
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "txHash": "0x123...",
 *   "message": "Profile mint transaction submitted",
 *   "status": "pending"
 * }
 */
router.post(
  "/mint-profile",
  validateSignature,
  rateLimitMiddleware,
  async (req, res, next) => {
    try {
      const { userAddress, validatedClaim } = req;

      if (!userAddress || !validatedClaim) {
        return res.status(400).json({
          success: false,
          error: "Invalid request",
        });
      }

      const { metadataCID } = validatedClaim;

      logger.info("Processing mint profile request", {
        userAddress,
        metadataCID,
        ip: req.ip,
      });

      // Execute transaction (mint to the signer's address)
      const result = await txService.mintProfile(userAddress, metadataCID);

      logger.info("Profile mint transaction successful", {
        userAddress,
        txHash: result.txHash,
      });

      res.json({
        success: true,
        txHash: result.txHash,
        message: "Profile mint transaction submitted successfully",
        status: result.status,
        explorer: `https://sepolia.basescan.org/tx/${result.txHash}`,
      });
    } catch (error: any) {
      logger.error("Mint profile request failed", {
        error: error.message,
        userAddress: req.userAddress,
        metadata: req.validatedClaim?.metadataCID,
      });
      next(error);
    }
  }
);

export default router;
