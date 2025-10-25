import { SupabaseClient } from "@supabase/supabase-js";
import { logger } from "../utils/logger";
import { retryWithBackoff } from "../utils/retry";

export interface HandleClaimedEvent {
  owner: string;
  handle: string;
  metadataCID: string;
  txHash: string;
  blockNumber: number;
  timestamp?: number;
}

export async function handleClaimedHandler(
  supabase: SupabaseClient,
  event: HandleClaimedEvent
): Promise<void> {
  logger.info(`Processing HandleClaimed: ${event.handle} -> ${event.owner}`);

  await retryWithBackoff(async () => {
    // Check if profile already exists (idempotency)
    const { data: existing } = await supabase
      .from("profiles")
      .select("address")
      .eq("address", event.owner.toLowerCase())
      .maybeSingle();

    if (existing) {
      logger.warn(`Profile already exists for ${event.owner}, updating handle`);

      // Update existing profile with new handle
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          handle: event.handle.toLowerCase(),
          metadata_cid: event.metadataCID,
          updated_at: new Date().toISOString(),
        })
        .eq("address", event.owner.toLowerCase());

      if (updateError) {
        logger.error("Error updating profile:", updateError);
        throw updateError;
      }

      logger.info(`Successfully updated profile for ${event.handle}`);
      return;
    }

    // Insert new profile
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
    const { error: repError } = await supabase.from("reputation").insert({
      address: event.owner.toLowerCase(),
      score: 0,
      last_updated: new Date().toISOString(),
    });

    if (repError && repError.code !== "23505") {
      // Ignore duplicate key errors
      logger.error("Error inserting reputation:", repError);
      throw repError;
    }

    logger.info(`Successfully indexed profile for ${event.handle}`);
  });
}
