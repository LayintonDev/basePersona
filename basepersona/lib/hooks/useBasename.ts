"use client";

import { useAccount } from "wagmi";
import { useQuery } from "@tanstack/react-query";
import { useGetHandleForAddress } from "../contracts/handleRegistry";
import { useHasProfile as useHasProfileOnChain } from "../contracts/profileSBT";
import { getProfileByAddress, getProfileByHandle } from "../api/profiles";
import type { Profile } from "../api/types";

/**
 * Hook to get current user's Basename
 * Combines on-chain handle lookup with API profile data
 */
export function useBasename() {
  const { address, isConnected } = useAccount();

  // Get handle from contract
  const {
    data: handle,
    isLoading: isLoadingHandle,
    error: handleError,
  } = useGetHandleForAddress(address);

  // Check if address has profile on-chain
  const { data: hasProfileOnChain, isLoading: isLoadingProfileOnChain } =
    useHasProfileOnChain(address);

  // Get profile from API (only if we have a handle)
  const {
    data: profile,
    isLoading: isLoadingProfile,
    error: profileError,
  } = useQuery<Profile | null>({
    queryKey: ["profile", "handle", handle],
    queryFn: async () => {
      if (!handle || handle === "") return null;
      return getProfileByHandle(handle as string);
    },
    enabled: !!handle && handle !== "",
  });

  const hasBasename = !!handle && handle !== "";
  const hasProfile = hasProfileOnChain === true || !!profile;

  return {
    // Wallet info
    address,
    isConnected,

    // Basename info
    handle: handle as string | undefined,
    hasBasename,
    isLoadingHandle,
    handleError,

    // Profile info
    profile,
    hasProfile,
    isLoadingProfile,
    profileError,

    // Loading states
    isLoading: isLoadingHandle || isLoadingProfile || isLoadingProfileOnChain,
    error: handleError || profileError,
  };
}

/**
 * Hook to check if a specific handle is available
 */
export function useCheckHandleAvailability(handle: string) {
  const { data: address } = useGetHandleForAddress(handle as any);

  return {
    isAvailable:
      !address || address === "0x0000000000000000000000000000000000000000",
    isTaken:
      !!address && address !== "0x0000000000000000000000000000000000000000",
    owner: address,
  };
}
