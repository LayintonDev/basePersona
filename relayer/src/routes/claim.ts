import { Router } from "express";
import { validateSignature } from "../middleware/validateSignature";
import { rateLimitMiddleware } from "../middleware/rateLimit";
import { TransactionService } from "../services/transactionService";
import { logger } from "../utils/logger";

const router = Router();
let txService: TransactionService;

export function initializeClaimRouter(transactionService: TransactionService) {
  txService = transactionService;
  return router;
}

/**
 * POST /v1/relayer/claim
 *
 * Request body:
 * {
 *   "handle": "alice",
 *   "metadataCID": "QmXxx...",
 *   "timestamp": 1234567890,
 *   "nonce": "random-uuid",
 *   "signature": "0xabc..."
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "txHash": "0x123...",
 *   "message": "Handle claim transaction submitted",
 *   "handle": "alice",
 *   "status": "pending"
 * }
 */
router.post(
  "/claim",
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

      const { handle, metadataCID } = validatedClaim;

      logger.info("Processing claim request", {
        userAddress,
        handle,
        metadataCID,
        ip: req.ip,
      });

      // Execute transaction
      const result = await txService.claimHandle(
        userAddress,
        handle,
        metadataCID
      );

      logger.info("Claim transaction successful", {
        userAddress,
        handle,
        txHash: result.txHash,
      });

      res.json({
        success: true,
        txHash: result.txHash,
        message: "Handle claim transaction submitted successfully",
        handle,
        status: result.status,
        explorer: `https://sepolia.basescan.org/tx/${result.txHash}`,
      });
    } catch (error: any) {
      logger.error("Claim request failed", {
        error: error.message,
        userAddress: req.userAddress,
        handle: req.validatedClaim?.handle,
      });
      next(error);
    }
  }
);

/**
 * GET /v1/relayer/status
 *
 * Get relayer status and gas balance
 */
router.get("/status", async (req, res, next) => {
  try {
    const balance = await txService.getBalance();
    const gasCost = await txService.estimateGasCost();

    res.json({
      success: true,
      relayer: {
        balance: balance.balanceETH,
        isLow: balance.isLow,
        isCritical: balance.isCritical,
        estimatedGasPerClaim: gasCost,
      },
      network: "Base Sepolia",
      chainId: 84532,
    });
  } catch (error: any) {
    logger.error("Status check failed", { error: error.message });
    next(error);
  }
});

/**
 * GET /v1/relayer/check/:handle
 *
 * Check if a handle is available
 */
router.get("/check/:handle", async (req, res, next) => {
  try {
    const { handle } = req.params;

    // Validate handle format
    if (!/^[a-zA-Z0-9-]{3,20}$/.test(handle)) {
      return res.status(400).json({
        success: false,
        error: "Invalid handle format",
        message:
          "Handle must be 3-20 characters, alphanumeric and hyphens only",
      });
    }

    const isAvailable = await txService.isHandleAvailable(handle.toLowerCase());

    res.json({
      success: true,
      handle: handle.toLowerCase(),
      available: isAvailable,
    });
  } catch (error: any) {
    logger.error("Handle check failed", {
      handle: req.params.handle,
      error: error.message,
    });
    next(error);
  }
});

export { router as claimRouter };
