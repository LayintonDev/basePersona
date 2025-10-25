import { Request, Response, NextFunction } from "express";
import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { SignatureError, ValidationError } from "../utils/errors";

const SIGNATURE_EXPIRY_SECONDS = parseInt(
  process.env.SIGNATURE_EXPIRY_SECONDS || "300"
);

export interface ClaimRequest {
  handle: string;
  metadataCID: string;
  timestamp: number;
  nonce: string;
  signature: string;
}

declare global {
  namespace Express {
    interface Request {
      userAddress?: string;
      validatedClaim?: ClaimRequest;
    }
  }
}

export async function validateSignature(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { handle, metadataCID, timestamp, nonce, signature } =
      req.body as ClaimRequest;

    // Validate required fields
    if (!handle || !metadataCID || !timestamp || !nonce || !signature) {
      throw new ValidationError(
        "Missing required fields: handle, metadataCID, timestamp, nonce, signature"
      );
    }

    // Validate handle format (3-20 chars, alphanumeric + hyphen)
    if (!/^[a-zA-Z0-9-]{3,20}$/.test(handle)) {
      throw new ValidationError(
        "Invalid handle format. Must be 3-20 characters, alphanumeric and hyphens only"
      );
    }

    // Validate timestamp (must be within expiry window)
    const now = Math.floor(Date.now() / 1000);
    const age = Math.abs(now - timestamp);

    if (age > SIGNATURE_EXPIRY_SECONDS) {
      throw new SignatureError(
        `Signature expired. Must be within ${SIGNATURE_EXPIRY_SECONDS} seconds. Age: ${age}s`
      );
    }

    // Reconstruct the message that was signed
    const message = JSON.stringify({
      action: "CLAIM_HANDLE",
      handle: handle.toLowerCase(),
      metadataCID,
      timestamp,
      nonce,
    });

    logger.debug("Validating signature", {
      message,
      signature,
      timestamp,
      age: `${age}s`,
    });

    // Verify signature
    let recoveredAddress: string;
    try {
      const messageHash = ethers.hashMessage(message);
      recoveredAddress = ethers.recoverAddress(messageHash, signature);
    } catch (error: any) {
      logger.error("Signature recovery failed", { error: error.message });
      throw new SignatureError("Invalid signature format");
    }

    // Validate recovered address
    if (!ethers.isAddress(recoveredAddress)) {
      throw new SignatureError("Invalid recovered address");
    }

    logger.info("Signature validated", {
      userAddress: recoveredAddress,
      handle: handle.toLowerCase(),
    });

    // Attach validated data to request
    req.userAddress = recoveredAddress;
    req.validatedClaim = {
      handle: handle.toLowerCase(),
      metadataCID,
      timestamp,
      nonce,
      signature,
    };

    next();
  } catch (error) {
    if (error instanceof ValidationError || error instanceof SignatureError) {
      next(error);
    } else {
      logger.error("Unexpected error in signature validation", { error });
      next(new SignatureError("Signature validation failed"));
    }
  }
}
