export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "BasePersona REST API",
    version: "1.0.0",
    description:
      "REST API for querying indexed BasePersona blockchain data from Base Sepolia testnet",
    contact: {
      name: "BasePersona Team",
      url: "https://github.com/basepersona",
    },
    license: {
      name: "MIT",
      url: "https://opensource.org/licenses/MIT",
    },
  },
  servers: [
    {
      url: "http://localhost:3000",
      description: "Development server",
    },
    {
      url: "https://api.basepersona.com",
      description: "Production server",
    },
  ],
  tags: [
    {
      name: "Health",
      description: "Health check endpoints",
    },
    {
      name: "Profiles",
      description: "Profile management and queries",
    },
    {
      name: "Reputation",
      description: "Reputation scores and tiers",
    },
    {
      name: "Tips",
      description: "Tip transactions",
    },
    {
      name: "Badges",
      description: "Badge queries",
    },
    {
      name: "Feed",
      description: "Activity feed",
    },
  ],
  paths: {
    "/v1/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        description: "Check if the API is running",
        responses: {
          200: {
            description: "API is running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    message: {
                      type: "string",
                      example: "BasePersona API is running",
                    },
                    timestamp: {
                      type: "string",
                      format: "date-time",
                      example: "2025-10-22T08:50:23.803Z",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/v1/profile/{handle}": {
      get: {
        tags: ["Profiles"],
        summary: "Get profile by handle",
        description: "Retrieve a user profile by their handle name",
        parameters: [
          {
            name: "handle",
            in: "path",
            required: true,
            description: "User handle",
            schema: { type: "string", example: "vitalik" },
          },
        ],
        responses: {
          200: {
            description: "Profile found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProfileResponse" },
              },
            },
          },
          404: {
            description: "Profile not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/profile/address/{address}": {
      get: {
        tags: ["Profiles"],
        summary: "Get profile by wallet address",
        description: "Retrieve a user profile by their wallet address",
        parameters: [
          {
            name: "address",
            in: "path",
            required: true,
            description: "Ethereum wallet address",
            schema: {
              type: "string",
              example: "0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B",
            },
          },
        ],
        responses: {
          200: {
            description: "Profile found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProfileResponse" },
              },
            },
          },
          404: {
            description: "Profile not found",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/profiles": {
      get: {
        tags: ["Profiles"],
        summary: "Get all profiles",
        description: "Retrieve all profiles with pagination",
        parameters: [
          {
            name: "limit",
            in: "query",
            description: "Number of results to return",
            schema: { type: "integer", default: 50, minimum: 1, maximum: 100 },
          },
          {
            name: "offset",
            in: "query",
            description: "Number of results to skip",
            schema: { type: "integer", default: 0, minimum: 0 },
          },
        ],
        responses: {
          200: {
            description: "Profiles retrieved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProfilesListResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/profiles/search": {
      get: {
        tags: ["Profiles"],
        summary: "Search profiles",
        description: "Search profiles by handle (partial match)",
        parameters: [
          {
            name: "q",
            in: "query",
            required: true,
            description: "Search query",
            schema: { type: "string", example: "vita" },
          },
          {
            name: "limit",
            in: "query",
            description: "Maximum number of results",
            schema: { type: "integer", default: 20, minimum: 1, maximum: 50 },
          },
        ],
        responses: {
          200: {
            description: "Search results",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    data: {
                      type: "array",
                      items: { $ref: "#/components/schemas/Profile" },
                    },
                    cached: { type: "boolean", example: false },
                  },
                },
              },
            },
          },
          400: {
            description: "Bad request - missing query",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ErrorResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/reputation/{address}": {
      get: {
        tags: ["Reputation"],
        summary: "Get reputation by address",
        description: "Get reputation score and stats for a wallet address",
        parameters: [
          {
            name: "address",
            in: "path",
            required: true,
            description: "Ethereum wallet address",
            schema: {
              type: "string",
              example: "0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B",
            },
          },
        ],
        responses: {
          200: {
            description: "Reputation data",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ReputationResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/tips/{address}": {
      get: {
        tags: ["Tips"],
        summary: "Get all tips for address",
        description: "Get all tips (sent + received) for a wallet address",
        parameters: [
          {
            name: "address",
            in: "path",
            required: true,
            description: "Ethereum wallet address",
            schema: {
              type: "string",
              example: "0x596BB27ceF5e94aEcA5Ba50E41Db077b1c23068B",
            },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 50 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", default: 0 },
          },
        ],
        responses: {
          200: {
            description: "Tips retrieved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TipsListResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/tips/{address}/sent": {
      get: {
        tags: ["Tips"],
        summary: "Get tips sent by address",
        description: "Get all tips sent by a wallet address",
        parameters: [
          {
            name: "address",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 50 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", default: 0 },
          },
        ],
        responses: {
          200: {
            description: "Tips sent",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TipsListResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/tips/{address}/received": {
      get: {
        tags: ["Tips"],
        summary: "Get tips received by address",
        description: "Get all tips received by a wallet address",
        parameters: [
          {
            name: "address",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 50 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", default: 0 },
          },
        ],
        responses: {
          200: {
            description: "Tips received",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/TipsListResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/badges/{address}": {
      get: {
        tags: ["Badges"],
        summary: "Get badges for address",
        description: "Get all badges earned by a wallet address",
        parameters: [
          {
            name: "address",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 50 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", default: 0 },
          },
        ],
        responses: {
          200: {
            description: "Badges retrieved",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/BadgesListResponse" },
              },
            },
          },
        },
      },
    },
    "/v1/feed": {
      get: {
        tags: ["Feed"],
        summary: "Get activity feed",
        description:
          "Get recent activity across all contracts (tips, badges, profiles)",
        parameters: [
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 50 },
          },
          {
            name: "offset",
            in: "query",
            schema: { type: "integer", default: 0 },
          },
        ],
        responses: {
          200: {
            description: "Activity feed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/FeedResponse" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Profile: {
        type: "object",
        properties: {
          id: {
            type: "string",
            format: "uuid",
            example: "550e8400-e29b-41d4-a716-446655440000",
          },
          address: {
            type: "string",
            example: "0x596bb27cef5e94aeca5ba50e41db077b1c23068b",
          },
          handle: { type: "string", example: "vitalik" },
          metadata_cid: { type: "string", example: "QmXxx..." },
          token_id: { type: "integer", example: 1 },
          created_at: {
            type: "string",
            format: "date-time",
            example: "2025-10-22T10:00:00.000Z",
          },
          updated_at: {
            type: "string",
            format: "date-time",
            example: "2025-10-22T10:00:00.000Z",
          },
        },
      },
      ProfileResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/Profile" },
          cached: { type: "boolean", example: false },
        },
      },
      ProfilesListResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          profiles: {
            type: "array",
            items: { $ref: "#/components/schemas/Profile" },
          },
          total: { type: "integer", example: 100 },
          pagination: {
            type: "object",
            properties: {
              limit: { type: "integer", example: 50 },
              offset: { type: "integer", example: 0 },
              total: { type: "integer", example: 100 },
            },
          },
          cached: { type: "boolean", example: false },
        },
      },
      Reputation: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          address: { type: "string" },
          score: { type: "integer", example: 1000 },
          tier: { type: "integer", example: 2 },
          tips_received: { type: "integer", example: 50 },
          tips_sent: { type: "integer", example: 30 },
          badges_count: { type: "integer", example: 5 },
          created_at: { type: "string", format: "date-time" },
          updated_at: { type: "string", format: "date-time" },
        },
      },
      ReputationResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: { $ref: "#/components/schemas/Reputation" },
          cached: { type: "boolean", example: false },
        },
      },
      Tip: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          tx_hash: { type: "string", example: "0xabc..." },
          from_address: { type: "string" },
          to_address: { type: "string" },
          amount: { type: "string", example: "1000000000000000000" },
          block_number: { type: "integer", example: 123456 },
          timestamp: { type: "string", format: "date-time" },
        },
      },
      TipsListResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          tips: {
            type: "array",
            items: { $ref: "#/components/schemas/Tip" },
          },
          total: { type: "integer", example: 100 },
          pagination: {
            type: "object",
            properties: {
              limit: { type: "integer" },
              offset: { type: "integer" },
              total: { type: "integer" },
            },
          },
          cached: { type: "boolean", example: false },
        },
      },
      Badge: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          tx_hash: { type: "string", example: "0xabc..." },
          recipient: { type: "string" },
          badge_tier: { type: "integer", example: 2 },
          block_number: { type: "integer", example: 123456 },
          timestamp: { type: "string", format: "date-time" },
        },
      },
      BadgesListResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          badges: {
            type: "array",
            items: { $ref: "#/components/schemas/Badge" },
          },
          total: { type: "integer" },
          pagination: { type: "object" },
          cached: { type: "boolean" },
        },
      },
      ActivityFeedItem: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          type: {
            type: "string",
            enum: ["tip", "badge", "profile", "handle"],
            example: "tip",
          },
          tx_hash: { type: "string" },
          from_address: { type: "string" },
          to_address: { type: "string" },
          address: { type: "string" },
          handle: { type: "string" },
          amount: { type: "string" },
          badge_tier: { type: "integer" },
          timestamp: { type: "string", format: "date-time" },
          block_number: { type: "integer" },
        },
      },
      FeedResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          activities: {
            type: "array",
            items: { $ref: "#/components/schemas/ActivityFeedItem" },
          },
          total: { type: "integer" },
          pagination: { type: "object" },
          cached: { type: "boolean" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          error: { type: "string", example: "Profile not found" },
        },
      },
    },
  },
};
