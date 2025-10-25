"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { getProfileByAddress, getProfileByHandle } from "../api/profiles";
import type { Profile } from "../api/types";

/**
 * Hook to fetch profile data (by address or handle)
 */
export function useProfile(addressOrHandle?: string) {
  const { address: connectedAddress } = useAccount();
  const lookupValue = addressOrHandle || connectedAddress;

  // Determine if it's an address (starts with 0x) or handle
  const isAddress = lookupValue?.startsWith("0x");

  return useQuery<Profile | null>({
    queryKey: ["profile", isAddress ? "address" : "handle", lookupValue],
    queryFn: async () => {
      if (!lookupValue) return null;

      if (isAddress) {
        return getProfileByAddress(lookupValue);
      } else {
        return getProfileByHandle(lookupValue);
      }
    },
    enabled: !!lookupValue,
    staleTime: 30000, // Cache for 30 seconds
  });
}

/**
 * Hook to update profile (optimistic updates).
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { address } = useAccount();

  return useMutation({
    mutationFn: async (updatedProfile: Partial<Profile>) => {
      // TODO: Implement profile update API call
      // For now, this is a placeholder
      return updatedProfile;
    },
    onMutate: async (updatedProfile) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({
        queryKey: ["profile", "address", address],
      });

      // Snapshot the previous value
      const previousProfile = queryClient.getQueryData([
        "profile",
        "address",
        address,
      ]);

      // Optimistically update
      queryClient.setQueryData(
        ["profile", "address", address],
        (old: Profile | null) => {
          if (!old) return null;
          return { ...old, ...updatedProfile };
        }
      );

      return { previousProfile };
    },
    onError: (err, updatedProfile, context) => {
      // Rollback on error
      if (context?.previousProfile) {
        queryClient.setQueryData(
          ["profile", "address", address],
          context.previousProfile
        );
      }
    },
    onSettled: () => {
      // Refetch after mutation....
      queryClient.invalidateQueries({
        queryKey: ["profile", "address", address],
      });
    },
  });
}
