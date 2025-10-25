// API Response Types

export interface Profile {
  handle: string;
  address: string;
  token_id: number;
  metadata_uri: string | null;
  created_at: string;
  updated_at: string;
  // Parsed metadata (if available)
  bio?: string;
  avatar?: string;
  social_links?: {
    twitter?: string;
    github?: string;
    website?: string;
  };
}

export interface Reputation {
  address: string;
  score: number;
  tier: "Bronze" | "Silver" | "Gold" | "Diamond";
  total_tips_received: string; // Wei amount as string
  total_tips_sent: string; // Wei amount as string
  badges_count: number;
  created_at: string;
  updated_at: string;
}

export interface Tip {
  id: number;
  from_address: string;
  to_address: string;
  amount: string; // Wei amount as string
  message: string | null;
  block_number: number;
  transaction_hash: string;
  timestamp: string;
}

export interface Badge {
  id: number;
  address: string;
  badge_type: number;
  metadata: string | null;
  issued_at: string;
  block_number: number;
  transaction_hash: string;
}

export interface Activity {
  id: number;
  event_type: "HandleClaimed" | "ProfileMinted" | "TipSent" | "BadgeMinted";
  address: string;
  data: Record<string, any>;
  block_number: number;
  transaction_hash: string;
  timestamp: string;
}

export interface APIResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}
