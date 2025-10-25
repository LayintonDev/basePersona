import { SupabaseClient } from "@supabase/supabase-js";
import { logger } from "../utils/logger";
import { retryWithBackoff } from "../utils/retry";

export interface TipSentEvent {
  from: string;
  to: string;
  token: string;
  amount: string;
  memo: string;
  txHash: string;
  blockNumber: number;
  timestamp?: number;
}

export async function tipSentHandler(
  supabase: SupabaseClient,
  event: TipSentEvent
): Promise<void> {
  logger.info(
    `Processing TipSent: ${event.from} -> ${event.to} (${event.amount})`
  );

  await retryWithBackoff(async () => {
    // Check if tip already indexed (idempotency by tx hash)
    const { data: existing } = await supabase
      .from("tips")
      .select("tx_hash")
      .eq("tx_hash", event.txHash)
      .maybeSingle();

    if (existing) {
      logger.warn(`Tip already indexed: ${event.txHash}`);
      return;
    }

    // Insert tip record
    const { error } = await supabase.from("tips").insert({
      from_address: event.from.toLowerCase(),
      to_address: event.to.toLowerCase(),
      token_address: event.token.toLowerCase(),
      amount: event.amount,
      memo: event.memo,
      tx_hash: event.txHash,
      block_number: event.blockNumber,
      timestamp: event.timestamp
        ? new Date(event.timestamp * 1000).toISOString()
        : new Date().toISOString(),
    });

    if (error) {
      logger.error("Error inserting tip:", error);
      throw error;
    }

    // Update reputation scores (simple increment for MVP)
    // Sender gets +1 point for being generous
    await supabase.rpc("increment_reputation", {
      user_address: event.from.toLowerCase(),
      points: 1,
    });

    // Receiver gets +2 points for being tipped
    await supabase.rpc("increment_reputation", {
      user_address: event.to.toLowerCase(),
      points: 2,
    });

    logger.info(`Successfully indexed tip: ${event.txHash}`);
  });
}
