// Profile API Calls

import { get } from "./client";
import type { Profile } from "./types";

/**
 * Get all profiles
 */
export async function getAllProfiles(): Promise<Profile[]> {
  return get<Profile[]>("/profiles");
}

/**
 * Get profile by Basename handle
 */
export async function getProfileByHandle(
  handle: string
): Promise<Profile | null> {
  try {
    return await get<Profile>(`/profiles/${handle}`);
  } catch (error: any) {
    if (error.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Get profile by wallet address
 */
export async function getProfileByAddress(
  address: string
): Promise<Profile | null> {
  try {
    return await get<Profile>(`/profiles/address/${address}`);
  } catch (error: any) {
    if (error.status === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * Search profiles by query
 */
export async function searchProfiles(query: string): Promise<Profile[]> {
  if (!query || query.trim().length === 0) {
    return [];
  }
  return get<Profile[]>("/profiles/search", { q: query });
}
