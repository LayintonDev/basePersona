import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config";
import { logger } from "../utils/logger";

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    supabaseClient = createClient(
      config.supabase.url,
      config.supabase.serviceKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );
    logger.info("✅ Supabase client initialized");
  }
  return supabaseClient;
}

// Database types
export interface Profile {
  id: string;
  address: string;
  handle: string;
  metadata_cid: string;
  token_id: number;
  created_at: string;
  updated_at: string;
}

export interface Reputation {
  id: string;
  address: string;
  score: number;
  tier: number;
  tips_received: number;
  tips_sent: number;
  badges_count: number;
  created_at: string;
  updated_at: string;
}

export interface Tip {
  id: string;
  tx_hash: string;
  from_address: string;
  to_address: string;
  amount: string;
  block_number: number;
  timestamp: string;
}

export interface Badge {
  id: string;
  tx_hash: string;
  recipient: string;
  badge_tier: number;
  block_number: number;
  timestamp: string;
}

export interface ActivityFeedItem {
  id: string;
  type: "tip" | "badge" | "profile" | "handle";
  tx_hash: string;
  from_address?: string;
  to_address?: string;
  address?: string;
  handle?: string;
  amount?: string;
  badge_tier?: number;
  timestamp: string;
  block_number: number;
}

// Social Features Types
export interface Follow {
  id: string;
  follower_address: string;
  following_address: string;
  created_at: string;
}

export interface Activity {
  id: string;
  user_address: string;
  activity_type:
    | "claim_handle"
    | "mint_profile"
    | "send_tip"
    | "receive_tip"
    | "award_badge"
    | "receive_badge"
    | "follow"
    | "unfollow";
  metadata: Record<string, any>;
  tx_hash?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_address: string;
  type: "new_follower" | "tip_received" | "badge_awarded" | "mention";
  title: string;
  content: string;
  metadata: Record<string, any>;
  read: boolean;
  created_at: string;
}

export interface FollowStats {
  following_count: number;
  followers_count: number;
}
