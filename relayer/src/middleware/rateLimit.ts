import rateLimit from "express-rate-limit";
import { RateLimitError } from "../utils/errors";
import { logger } from "../utils/logger";

const RATE_LIMIT_WINDOW_MS = parseInt(
  process.env.RATE_LIMIT_WINDOW_MS || "86400000"
); // 24 hours
const RATE_LIMIT_MAX_REQUESTS = parseInt(
  process.env.RATE_LIMIT_MAX_REQUESTS || "3"
); // 3 claims per day

export const rateLimitMiddleware = rateLimit({
  windowMs: RATE_LIMIT_WINDOW_MS,
  max: RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Rate limit by user address (from signature validation)
    return req.userAddress || req.ip || "unknown";
  },
  handler: (req, res) => {
    const address = req.userAddress || req.ip;
    logger.warn("Rate limit exceeded", {
      address,
      ip: req.ip,
      path: req.path,
    });

    res.status(429).json({
      success: false,
      error: "Rate limit exceeded",
      code: "RATE_LIMIT_ERROR",
      message: `You can only claim ${RATE_LIMIT_MAX_REQUESTS} handles per ${
        RATE_LIMIT_WINDOW_MS / 1000 / 60 / 60
      } hours. Please try again later.`,
      retryAfter: res.getHeader("Retry-After"),
    });
  },
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === "/health";
  },
});

// IP-based rate limiting (as backup)
export const ipRateLimitMiddleware = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 requests per hour per IP
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn("IP rate limit exceeded", {
      ip: req.ip,
      path: req.path,
    });

    res.status(429).json({
      success: false,
      error: "Too many requests from this IP",
      code: "IP_RATE_LIMIT_ERROR",
      message:
        "Too many requests from your IP address. Please try again later.",
      retryAfter: res.getHeader("Retry-After"),
    });
  },
  skip: (req) => req.path === "/health",
});
