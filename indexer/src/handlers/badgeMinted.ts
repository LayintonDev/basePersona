import { SupabaseClient } from "@supabase/supabase-js";
import { logger } from "../utils/logger";
import { retryWithBackoff } from "../utils/retry";

export interface BadgeMintedEvent {
  recipient: string;
  badgeType: string;
  tokenId: string;
  txHash: string;
  blockNumber: number;
  timestamp?: number;
}

export async function badgeMintedHandler(
  supabase: SupabaseClient,
  event: BadgeMintedEvent
): Promise<void> {
  logger.info(
    `Processing BadgeMinted: ${event.badgeType} -> ${event.recipient} (tokenId=${event.tokenId})`
  );

  await retryWithBackoff(async () => {
    // Check if badge already indexed
    const { data: existing } = await supabase
      .from("badges")
      .select("token_id")
      .eq("token_id", event.tokenId)
      .maybeSingle();

    if (existing) {
      logger.warn(`Badge already indexed: tokenId=${event.tokenId}`);
      return;
    }

    // Insert badge record
    const { error } = await supabase.from("badges").insert({
      address: event.recipient.toLowerCase(),
      badge_type: event.badgeType,
      token_id: event.tokenId,
      tx_hash: event.txHash,
      block_number: event.blockNumber,
      issued_at: event.timestamp
        ? new Date(event.timestamp * 1000).toISOString()
        : new Date().toISOString(),
    });

    if (error) {
      logger.error("Error inserting badge:", error);
      throw error;
    }

    // Update reputation based on badge tier
    const badgeTierPoints: Record<string, number> = {
      BRONZE: 10,
      SILVER: 25,
      GOLD: 50,
      PLATINUM: 100,
      DIAMOND: 200,
      LEGENDARY: 500,
      FOUNDER: 1000,
    };

    const points = badgeTierPoints[event.badgeType] || 5;

    await supabase.rpc("increment_reputation", {
      user_address: event.recipient.toLowerCase(),
      points,
    });

    logger.info(
      `Successfully indexed badge: ${event.badgeType} for ${event.recipient}`
    );
  });
}
