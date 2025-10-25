import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import { config, validateConfig } from "./config";
import { logger } from "./utils/logger";
import routes from "./routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";
import { swaggerDocument } from "./config/swagger";

class App {
  public app: Application;

  constructor() {
    this.app = express();
    this.validateEnvironment();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  private validateEnvironment() {
    try {
      validateConfig();
    } catch (error) {
      logger.error("Configuration validation failed", { error });
      process.exit(1);
    }
  }

  private setupMiddleware() {
    // Security
    this.app.use(helmet());

    // CORS
    this.app.use(
      cors({
        origin: config.corsOrigin,
        credentials: true,
      })
    );

    // Compression
    this.app.use(compression());

    // Body parsing
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      message: "Too many requests from this IP, please try again later",
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use("/v1", limiter);

    // Request logging
    this.app.use(requestLogger);

    logger.info("✅ Middleware configured");
  }

  private setupRoutes() {
    // Swagger documentation
    this.app.use(
      "/api-docs",
      swaggerUi.serve,
      swaggerUi.setup(swaggerDocument, {
        customCss: ".swagger-ui .topbar { display: none }",
        customSiteTitle: "BasePersona API Docs",
      })
    );

    // API routes
    this.app.use("/v1", routes);

    // Root endpoint
    this.app.get("/", (req, res) => {
      res.json({
        success: true,
        message: "BasePersona API",
        version: "1.0.0",
        docs: "/api-docs",
        health: "/v1/health",
      });
    });

    logger.info("✅ Routes configured");
  }

  private setupErrorHandling() {
    // 404 handler
    this.app.use(notFoundHandler);

    // Error handler
    this.app.use(errorHandler);
  }

  public start() {
    const port = config.port;

    this.app.listen(port, () => {
      logger.info(`🚀 BasePersona API is running`);
      logger.info(`📡 Server listening on port ${port}`);
      logger.info(`🌍 Environment: ${config.nodeEnv}`);
      logger.info(`📊 Cache TTL: ${config.cache.ttl}s`);
      logger.info(
        `🔒 Rate limit: ${config.rateLimit.maxRequests} requests per ${
          config.rateLimit.windowMs / 1000
        }s`
      );
      logger.info(`\n✅ API is ready to accept requests!`);
    });
  }
}

export default App;
