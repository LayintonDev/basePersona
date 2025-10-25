import { SupabaseClient } from "@supabase/supabase-js";
import { logger } from "../utils/logger";
import { retryWithBackoff } from "../utils/retry";

export interface ProfileMintedEvent {
  owner: string;
  tokenId: string;
  metadataCID: string;
  txHash: string;
  blockNumber: number;
  timestamp?: number;
}

export async function profileMintedHandler(
  supabase: SupabaseClient,
  event: ProfileMintedEvent
): Promise<void> {
  logger.info(
    `Processing ProfileMinted: tokenId=${event.tokenId} owner=${event.owner}`
  );

  await retryWithBackoff(async () => {
    // Update profile with tokenId and SBT metadata
    const { error } = await supabase
      .from("profiles")
      .update({
        token_id: event.tokenId,
        sbt_metadata_cid: event.metadataCID,
        updated_at: new Date().toISOString(),
      })
      .eq("address", event.owner.toLowerCase());

    if (error) {
      logger.error("Error updating profile with SBT data:", error);
      throw error;
    }

    logger.info(`Successfully indexed ProfileSBT minting for ${event.owner}`);
  });
}
