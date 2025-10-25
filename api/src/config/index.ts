import dotenv from "dotenv";
import path from "path";

// Load environment variables
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

interface Config {
  // Server
  port: number;
  nodeEnv: string;

  // Supabase
  supabase: {
    url: string;
    serviceKey: string;
    anonKey: string;
  };

  // Cache
  cache: {
    ttl: number;
    checkPeriod: number;
  };

  // Rate Limiting
  rateLimit: {
    windowMs: number;
    maxRequests: number;
  };

  // Logging
  logLevel: string;

  // CORS
  corsOrigin: string;

  // Contracts (for reference)
  contracts: {
    handleRegistry: string;
    profileSBT: string;
    tipVault: string;
    reputationManager: string;
  };
}

export const config: Config = {
  port: parseInt(process.env.PORT || "3000", 10),
  nodeEnv: process.env.NODE_ENV || "development",

  supabase: {
    url: process.env.SUPABASE_URL || "",
    serviceKey: process.env.SUPABASE_SERVICE_KEY || "",
    anonKey: process.env.SUPABASE_ANON_KEY || "",
  },

  cache: {
    ttl: parseInt(process.env.CACHE_TTL || "300", 10), // 5 minutes default
    checkPeriod: parseInt(process.env.CACHE_CHECK_PERIOD || "60", 10),
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "60000", 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100", 10),
  },

  logLevel: process.env.LOG_LEVEL || "info",
  corsOrigin: process.env.CORS_ORIGIN || "*",

  contracts: {
    handleRegistry: process.env.HANDLE_REGISTRY_ADDRESS || "",
    profileSBT: process.env.PROFILE_SBT_ADDRESS || "",
    tipVault: process.env.TIP_VAULT_ADDRESS || "",
    reputationManager: process.env.REPUTATION_MANAGER_ADDRESS || "",
  },
};

// Validate required environment variables
export function validateConfig(): void {
  const required = [
    "SUPABASE_URL",
    "SUPABASE_SERVICE_KEY",
    "SUPABASE_ANON_KEY",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }

  console.log("✅ Configuration validated");
}
