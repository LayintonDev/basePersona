# Phase 2: Backend Infrastructure

**Duration**: 5 days (October 15-19, 2025)  
**Team**: Backend Developer(s)  
**Status**: ⚪ Not Started  
**Prerequisites**: Phase 1 complete (contracts deployed)

---

## Objectives

Build robust backend infrastructure including event indexer, relayer service, and REST API to support frontend and third-party integrations.

---

## Sprint 2A: Event Indexer (Days 8-10)

**Dates**: October 15-17, 2025

### Overview

The indexer listens to Base testnet for smart contract events and writes normalized data to Supabase for fast querying.

### Project Setup

```bash
cd indexer
npm init -y
npm install ethers dotenv @supabase/supabase-js winston
npm install -D typescript @types/node tsx nodemon
npx tsc --init
```

### Directory Structure

```
indexer/
├── src/
│   ├── index.ts              # Main entry point
│   ├── config/
│   │   └── contracts.ts      # Contract addresses & ABIs
│   ├── handlers/
│   │   ├── handleClaimed.ts
│   │   ├── profileMinted.ts
│   │   ├── tipSent.ts
│   │   └── badgeMinted.ts
│   ├── db/
│   │   ├── client.ts         # Supabase client
│   │   └── queries.ts        # Database operations
│   ├── services/
│   │   ├── eventListener.ts  # WebSocket connection
│   │   └── blockTracker.ts   # Track processed blocks
│   └── utils/
│       ├── logger.ts         # Winston logger
│       └── retry.ts          # Retry logic
├── .env
├── package.json
└── tsconfig.json
```

### Core Implementation

#### index.ts

```typescript
import { ethers } from "ethers";
import { createClient } from "@supabase/supabase-js";
import { logger } from "./utils/logger";
import { EventListener } from "./services/eventListener";
import { contracts } from "./config/contracts";

async function main() {
  logger.info("Starting BasePersona Indexer...");

  // Initialize provider
  const provider = new ethers.WebSocketProvider(process.env.BASE_WS_URL!);

  // Initialize Supabase
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );

  // Start event listener
  const eventListener = new EventListener(provider, supabase);
  await eventListener.start();

  // Graceful shutdown
  process.on("SIGINT", async () => {
    logger.info("Shutting down indexer...");
    await eventListener.stop();
    process.exit(0);
  });
}

main().catch((error) => {
  logger.error("Fatal error:", error);
  process.exit(1);
});
```

#### services/eventListener.ts

```typescript
import { ethers } from "ethers";
import { SupabaseClient } from "@supabase/supabase-js";
import { handleClaimedHandler } from "../handlers/handleClaimed";
import { profileMintedHandler } from "../handlers/profileMinted";
import { tipSentHandler } from "../handlers/tipSent";
import { badgeMintedHandler } from "../handlers/badgeMinted";
import { contracts } from "../config/contracts";
import { logger } from "../utils/logger";

export class EventListener {
  private contracts: Map<string, ethers.Contract> = new Map();

  constructor(
    private provider: ethers.WebSocketProvider,
    private supabase: SupabaseClient
  ) {
    this.initializeContracts();
  }

  private initializeContracts() {
    // Initialize all contract instances
    this.contracts.set(
      "handleRegistry",
      new ethers.Contract(
        contracts.handleRegistry.address,
        contracts.handleRegistry.abi,
        this.provider
      )
    );

    this.contracts.set(
      "profileSBT",
      new ethers.Contract(
        contracts.profileSBT.address,
        contracts.profileSBT.abi,
        this.provider
      )
    );

    // ... initialize other contracts
  }

  async start() {
    logger.info("Starting event listeners...");

    // Listen to HandleClaimed
    const handleRegistry = this.contracts.get("handleRegistry")!;
    handleRegistry.on(
      "HandleClaimed",
      async (owner, handle, metadataCID, event) => {
        await handleClaimedHandler(this.supabase, {
          owner,
          handle,
          metadataCID,
          txHash: event.log.transactionHash,
          blockNumber: event.log.blockNumber,
        });
      }
    );

    // Listen to ProfileMinted
    const profileSBT = this.contracts.get("profileSBT")!;
    profileSBT.on(
      "ProfileMinted",
      async (owner, tokenId, metadataCID, event) => {
        await profileMintedHandler(this.supabase, {
          owner,
          tokenId: tokenId.toString(),
          metadataCID,
          txHash: event.log.transactionHash,
          blockNumber: event.log.blockNumber,
        });
      }
    );

    // ... set up other listeners

    logger.info("All event listeners active");
  }

  async stop() {
    this.contracts.forEach((contract) => {
      contract.removeAllListeners();
    });
    await this.provider.destroy();
  }
}
```

#### handlers/handleClaimed.ts

```typescript
import { SupabaseClient } from "@supabase/supabase-js";
import { logger } from "../utils/logger";
import { retryWithBackoff } from "../utils/retry";

interface HandleClaimedEvent {
  owner: string;
  handle: string;
  metadataCID: string;
  txHash: string;
  blockNumber: number;
}

export async function handleClaimedHandler(
  supabase: SupabaseClient,
  event: HandleClaimedEvent
) {
  logger.info(`Processing HandleClaimed: ${event.handle} -> ${event.owner}`);

  await retryWithBackoff(async () => {
    // Check if already processed (idempotency)
    const { data: existing } = await supabase
      .from("profiles")
      .select("address")
      .eq("address", event.owner.toLowerCase())
      .single();

    if (existing) {
      logger.warn(`Profile already exists for ${event.owner}, skipping`);
      return;
    }

    // Insert profile
    const { error } = await supabase.from("profiles").insert({
      address: event.owner.toLowerCase(),
      handle: event.handle.toLowerCase(),
      metadata_cid: event.metadataCID,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (error) {
      logger.error("Error inserting profile:", error);
      throw error;
    }

    // Initialize reputation entry
    await supabase.from("reputation").insert({
      address: event.owner.toLowerCase(),
      score: 0,
      last_updated: new Date().toISOString(),
    });

    logger.info(`Successfully indexed profile for ${event.handle}`);
  });
}
```

### Deliverables Checklist

- [ ] WebSocket connection to Base testnet with auto-reconnect
- [ ] Event handlers for all 4 core events
- [ ] Idempotency checks (prevent duplicate inserts)
- [ ] Retry logic with exponential backoff
- [ ] Winston logger with different log levels
- [ ] Block height tracking in database
- [ ] Error handling and alerting
- [ ] Docker containerization (optional)
- [ ] Health check endpoint (optional)
- [ ] Unit tests for handlers

### Testing

```bash
# Run indexer locally
npm run dev

# Test with a real transaction on testnet
# (execute contract function and verify indexer catches it)

# Check Supabase tables for new entries
```

---

## Sprint 2B: Relayer/Paymaster Service (Days 10-11)

**Dates**: October 17-18, 2025

### Overview

Relayer service accepts signed attestations from users and executes gasless handle claims on their behalf.

### Project Setup

```bash
cd relayer
npm init -y
npm install express ethers dotenv cors express-rate-limit
npm install -D typescript @types/express @types/node tsx nodemon
npx tsc --init
```

### Directory Structure

```
relayer/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── claim.ts
│   ├── middleware/
│   │   ├── rateLimit.ts
│   │   └── validateSignature.ts
│   ├── services/
│   │   ├── gasMonitor.ts
│   │   └── transactionService.ts
│   └── utils/
│       ├── logger.ts
│       └── errors.ts
├── .env
└── package.json
```

### Core Implementation

#### index.ts

```typescript
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { claimRouter } from "./routes/claim";
import { logger } from "./utils/logger";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/v1/relayer", claimRouter);

// Error handler
app.use((err: any, req: any, res: any, next: any) => {
  logger.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  logger.info(`Relayer service running on port ${PORT}`);
});
```

#### routes/claim.ts

```typescript
import { Router } from "express";
import { ethers } from "ethers";
import { rateLimitMiddleware } from "../middleware/rateLimit";
import { validateSignature } from "../middleware/validateSignature";
import { TransactionService } from "../services/transactionService";
import { logger } from "../utils/logger";

const router = Router();
const txService = new TransactionService();

interface ClaimRequest {
  handle: string;
  metadataCID: string;
  signature: string;
  timestamp: number;
  nonce: string;
}

router.post(
  "/claim",
  rateLimitMiddleware,
  validateSignature,
  async (req, res) => {
    try {
      const { handle, metadataCID, signature } = req.body as ClaimRequest;
      const userAddress = req.userAddress; // Added by validateSignature middleware

      logger.info(`Processing claim for ${handle} from ${userAddress}`);

      // Execute transaction
      const txHash = await txService.claimHandle(
        userAddress,
        handle,
        metadataCID
      );

      res.json({
        success: true,
        txHash,
        message: "Handle claim transaction submitted",
      });
    } catch (error: any) {
      logger.error("Claim error:", error);
      res.status(400).json({
        success: false,
        error: error.message,
      });
    }
  }
);

export { router as claimRouter };
```

#### middleware/validateSignature.ts

```typescript
import { ethers } from "ethers";
import { logger } from "../utils/logger";

export async function validateSignature(req: any, res: any, next: any) {
  try {
    const { handle, metadataCID, timestamp, nonce, signature } = req.body;

    // Check timestamp (must be within 5 minutes)
    const now = Math.floor(Date.now() / 1000);
    if (Math.abs(now - timestamp) > 300) {
      return res.status(400).json({ error: "Signature expired" });
    }

    // Reconstruct message
    const message = JSON.stringify({
      action: "CLAIM_HANDLE",
      handle,
      metadataCID,
      timestamp,
      nonce,
    });

    // Verify signature
    const messageHash = ethers.hashMessage(message);
    const recoveredAddress = ethers.recoverAddress(messageHash, signature);

    req.userAddress = recoveredAddress;
    next();
  } catch (error) {
    logger.error("Signature validation error:", error);
    res.status(400).json({ error: "Invalid signature" });
  }
}
```

#### services/transactionService.ts

```typescript
import { ethers } from "ethers";
import { logger } from "../utils/logger";

export class TransactionService {
  private provider: ethers.JsonRpcProvider;
  private wallet: ethers.Wallet;
  private handleRegistry: ethers.Contract;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.BASE_RPC_URL!);
    this.wallet = new ethers.Wallet(
      process.env.RELAYER_PRIVATE_KEY!,
      this.provider
    );

    this.handleRegistry = new ethers.Contract(
      process.env.HANDLE_REGISTRY_ADDRESS!,
      ["function claimHandle(string handle, string metadataCID) external"],
      this.wallet
    );
  }

  async claimHandle(
    userAddress: string,
    handle: string,
    metadataCID: string
  ): Promise<string> {
    try {
      // Check gas balance
      const balance = await this.provider.getBalance(this.wallet.address);
      const minBalance = ethers.parseEther("0.01");

      if (balance < minBalance) {
        logger.error("Relayer balance too low:", ethers.formatEther(balance));
        throw new Error("Relayer out of funds");
      }

      // Execute transaction
      const tx = await this.handleRegistry.claimHandle(handle, metadataCID, {
        gasLimit: 150000,
      });

      logger.info(`Transaction sent: ${tx.hash}`);

      // Don't wait for confirmation (return immediately)
      return tx.hash;
    } catch (error: any) {
      logger.error("Transaction error:", error);
      throw new Error(`Failed to claim handle: ${error.message}`);
    }
  }
}
```

### Deliverables Checklist

- [ ] Express API with `/v1/relayer/claim` endpoint
- [ ] Signature verification middleware
- [ ] Rate limiting (3 claims per address per day)
- [ ] Timestamp expiry check (5 min window)
- [ ] Gas balance monitoring
- [ ] Transaction service with retry logic
- [ ] Error handling with clear messages
- [ ] CORS configuration
- [ ] Logging with Winston
- [ ] Health check endpoint
- [ ] Docker containerization
- [ ] Unit tests for signature validation

---

## Sprint 2C: REST API & GraphQL (Days 11-12)

**Dates**: October 18-19, 2025

### Overview

REST API to query indexed data from Supabase for frontend and third-party developers.

### Project Setup

```bash
cd api
npm init -y
npm install express @supabase/supabase-js dotenv cors node-cache
npm install swagger-ui-express swagger-jsdoc
npm install -D typescript @types/express @types/node tsx
npx tsc --init
```

### API Endpoints

| Endpoint                       | Method | Description                      |
| ------------------------------ | ------ | -------------------------------- |
| `/v1/profile/:handle`          | GET    | Get profile by handle            |
| `/v1/profile/address/:address` | GET    | Get profile by address           |
| `/v1/feed`                     | GET    | Get activity feed (tips, badges) |
| `/v1/badges/:address`          | GET    | Get badges for address           |
| `/v1/reputation/leaderboard`   | GET    | Get top users by reputation      |
| `/v1/search?q=`                | GET    | Search profiles by handle        |

### Core Implementation

#### routes/profile.ts

```typescript
import { Router } from "express";
import { SupabaseClient } from "@supabase/supabase-js";
import NodeCache from "node-cache";

const router = Router();
const cache = new NodeCache({ stdTTL: 60 }); // 60 second cache

export function createProfileRouter(supabase: SupabaseClient) {
  // Get profile by handle
  router.get("/:handle", async (req, res) => {
    try {
      const { handle } = req.params;
      const cacheKey = `profile:handle:${handle}`;

      // Check cache
      const cached = cache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      // Query database
      const { data, error } = await supabase
        .from("profiles")
        .select(
          `
          *,
          reputation(*),
          badges(*)
        `
        )
        .eq("handle", handle.toLowerCase())
        .single();

      if (error || !data) {
        return res.status(404).json({ error: "Profile not found" });
      }

      // Cache result
      cache.set(cacheKey, data);

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get profile by address
  router.get("/address/:address", async (req, res) => {
    try {
      const { address } = req.params;
      const cacheKey = `profile:address:${address}`;

      const cached = cache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      const { data, error } = await supabase
        .from("profiles")
        .select(
          `
          *,
          reputation(*),
          badges(*)
        `
        )
        .eq("address", address.toLowerCase())
        .single();

      if (error || !data) {
        return res.status(404).json({ error: "Profile not found" });
      }

      cache.set(cacheKey, data);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return router;
}
```

#### routes/feed.ts

```typescript
router.get("/", async (req, res) => {
  try {
    const { limit = 20, cursor } = req.query;

    // Get recent tips
    const { data: tips } = await supabase
      .from("tips")
      .select(
        "*, from_profile:profiles!from_address(*), to_profile:profiles!to_address(*)"
      )
      .order("timestamp", { ascending: false })
      .limit(Number(limit));

    // Get recent badges
    const { data: badges } = await supabase
      .from("badges")
      .select("*, profile:profiles(*)")
      .order("issued_at", { ascending: false })
      .limit(Number(limit));

    // Merge and sort by timestamp
    const feed = [
      ...tips.map((t) => ({ type: "tip", data: t, timestamp: t.timestamp })),
      ...badges.map((b) => ({
        type: "badge",
        data: b,
        timestamp: b.issued_at,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      )
      .slice(0, Number(limit));

    res.json({ feed, hasMore: feed.length === Number(limit) });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});
```

### Swagger Documentation

```typescript
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "BasePersona API",
      version: "1.0.0",
      description: "API for BasePersona identity and reputation system",
    },
    servers: [{ url: "http://localhost:3002", description: "Development" }],
  },
  apis: ["./src/routes/*.ts"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
```

### Deliverables Checklist

- [ ] All API endpoints implemented
- [ ] Response caching with node-cache
- [ ] Error handling middleware
- [ ] CORS configuration
- [ ] Swagger/OpenAPI documentation
- [ ] Rate limiting (optional)
- [ ] Pagination for feed
- [ ] Search functionality
- [ ] Leaderboard endpoint
- [ ] Health check endpoint
- [ ] Docker containerization
- [ ] Integration tests with Supabase

---

## Deployment Strategy

### Option 1: Railway/Render

```bash
# Deploy indexer
railway up

# Deploy relayer
railway up

# Deploy API
railway up
```

### Option 2: Docker Compose (local/VPS)

```yaml
version: "3.8"
services:
  indexer:
    build: ./indexer
    environment:
      - BASE_WS_URL=${BASE_WS_URL}
      - SUPABASE_URL=${SUPABASE_URL}
    restart: always

  relayer:
    build: ./relayer
    ports:
      - "3001:3001"
    environment:
      - BASE_RPC_URL=${BASE_RPC_URL}
      - RELAYER_PRIVATE_KEY=${RELAYER_PRIVATE_KEY}
    restart: always

  api:
    build: ./api
    ports:
      - "3002:3002"
    environment:
      - SUPABASE_URL=${SUPABASE_URL}
    restart: always
```

---

## Monitoring & Alerts

### Sentry Setup

```typescript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

### Health Checks

- Indexer: Check last processed block age (< 5 min)
- Relayer: Check wallet balance (> 0.01 ETH)
- API: Check Supabase connection

---

## Handoff to Phase 3

**Requirements for Frontend Team:**

- [ ] API base URL documented
- [ ] All endpoints documented with examples
- [ ] Relayer URL for gasless claims
- [ ] Swagger docs accessible
- [ ] Test data available (use Postman/curl)

**Handoff Artifacts:**

- API documentation (Swagger UI)
- Example curl commands
- Postman collection
- Environment variable template

---

**Phase Owner**: Backend Lead  
**Last Updated**: October 8, 2025
