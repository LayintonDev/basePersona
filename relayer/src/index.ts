import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import { initializeClaimRouter } from "./routes/claim";
import { initializeMintProfileRouter } from "./routes/mintProfile";
import { initializeSendTipRouter } from "./routes/sendTip";
import { initializeAwardBadgeRouter } from "./routes/awardBadge";
import { initializeUpdateReputationRouter } from "./routes/updateReputation";
import { ipRateLimitMiddleware } from "./middleware/rateLimit";
import { TransactionService } from "./services/transactionService";
import { logger } from "./utils/logger";
import { RelayerError } from "./utils/errors";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || [
      "http://localhost:3000",
      "http://localhost:3001",
    ],
    credentials: true,
  })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IP-based rate limiting (global)
app.use(ipRateLimitMiddleware);

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info("Incoming request", {
    method: req.method,
    path: req.path,
    ip: req.ip,
  });
  next();
});

// Health check endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "basepersona-relayer",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Initialize services
let txService: TransactionService;

async function initializeServices() {
  try {
    logger.info("Initializing transaction service...");
    txService = new TransactionService();

    // Start gas monitoring
    await txService.startMonitoring();

    logger.info("✅ Transaction service initialized");

    // Register routes AFTER txService is initialized
    app.use("/v1/relayer", initializeClaimRouter(txService));
    app.use("/v1/relayer", initializeMintProfileRouter(txService));
    app.use("/v1/relayer/send-tip", initializeSendTipRouter(txService));
    app.use("/v1/relayer/award-badge", initializeAwardBadgeRouter(txService));
    app.use(
      "/v1/relayer/update-reputation",
      initializeUpdateReputationRouter(txService)
    );
  } catch (error: any) {
    logger.error("Failed to initialize services", { error: error.message });
    throw error;
  }
}

// Root endpoint (register before services initialize)
app.get("/", (req: Request, res: Response) => {
  res.json({
    service: "BasePersona Relayer",
    version: "1.0.0",
    description: "Gasless transaction service for BasePersona contracts",
    endpoints: {
      health: "GET /health",
      claim: "POST /v1/relayer/claim",
      mintProfile: "POST /v1/relayer/mint-profile",
      sendTip: "POST /v1/relayer/send-tip",
      status: "GET /v1/relayer/status",
      checkHandle: "GET /v1/relayer/check/:handle",
    },
    documentation: "See README.md",
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: "Not found",
    message: `Endpoint ${req.method} ${req.path} not found`,
  });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof RelayerError) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message,
      code: err.code,
    });
  }

  logger.error("Unhandled error", {
    error: err.message,
    stack: err.stack,
    path: req.path,
  });

  res.status(500).json({
    success: false,
    error: "Internal server error",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// Start server
async function start() {
  try {
    logger.info("🚀 Starting BasePersona Relayer...");

    // Initialize services first
    await initializeServices();

    // Start Express server
    app.listen(PORT, () => {
      logger.info(`✅ Relayer service running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || "development"}`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
      logger.info(`API docs: http://localhost:${PORT}/`);
    });
  } catch (error: any) {
    logger.error("Failed to start relayer", { error: error.message });
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGINT", () => {
  logger.info("Shutting down relayer...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  logger.info("Shutting down relayer...");
  process.exit(0);
});

// Start the server
start().catch((error) => {
  logger.error("Fatal error", { error: error.message });
  process.exit(1);
});
