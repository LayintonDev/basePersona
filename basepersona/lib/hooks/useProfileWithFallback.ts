"use client";

import { useQuery } from "@tanstack/react-query";
import { useReadContract } from "wagmi";
import { Address } from "viem";
import { getProfileByHandle } from "../api/profiles";
import HandleRegistryABI from "@/abis/HandleRegistry.json";
import ProfileSBTABI from "@/abis/ProfileSBT.json";
import type { Profile } from "../api/types";

const HANDLE_REGISTRY_ADDRESS = process.env
  .NEXT_PUBLIC_HANDLE_REGISTRY_ADDRESS as Address;
const PROFILE_SBT_ADDRESS = process.env
  .NEXT_PUBLIC_PROFILE_SBT_ADDRESS as Address;

/**
 * Hook to get profile data with blockchain fallback
 * First tries API, then falls back to on-chain data if not indexed yet
 */
export function useProfileWithFallback(handle: string) {
  // Get address from handle
  const {
    data: address,
    isLoading: isLoadingAddress,
    error: addressError,
  } = useReadContract({
    address: HANDLE_REGISTRY_ADDRESS,
    abi: HandleRegistryABI.abi,
    functionName: "resolveHandle",
    args: [handle],
    query: {
      enabled: !!handle,
    },
  });

  console.log("🔍 Step 1 - Resolve handle:", {
    handle,
    address: address?.toString(),
    isLoadingAddress,
    error: addressError?.message,
  });

  // Get token ID for address
  const {
    data: tokenId,
    isLoading: isLoadingTokenId,
    error: tokenIdError,
  } = useReadContract({
    address: PROFILE_SBT_ADDRESS,
    abi: ProfileSBTABI.abi,
    functionName: "tokenOfOwner",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  console.log("🔍 Step 2 - Get tokenId:", {
    address: address?.toString(),
    tokenId: tokenId?.toString(),
    isLoadingTokenId,
    error: tokenIdError?.message,
  });

  // Get token URI (metadata)
  const {
    data: tokenURI,
    isLoading: isLoadingTokenURI,
    error: tokenURIError,
  } = useReadContract({
    address: PROFILE_SBT_ADDRESS,
    abi: ProfileSBTABI.abi,
    functionName: "tokenURI",
    args: tokenId !== undefined ? [tokenId] : undefined,
    query: {
      enabled: tokenId !== undefined,
    },
  });

  console.log("🔍 Step 3 - Get tokenURI:", {
    tokenId: tokenId?.toString(),
    tokenURI:
      typeof tokenURI === "string"
        ? tokenURI.substring(0, 100) + "..."
        : tokenURI,
    isLoadingTokenURI,
    error: tokenURIError?.message,
  });

  // Check if we're still loading on-chain data
  const isLoadingOnChain =
    isLoadingAddress || isLoadingTokenId || isLoadingTokenURI;
  const hasOnChainData = !!address && tokenId !== undefined && !!tokenURI;

  console.log("🔍 On-chain status:", { isLoadingOnChain, hasOnChainData });

  return useQuery<Profile | null>({
    queryKey: [
      "profile",
      "handle",
      handle,
      address?.toString(),
      tokenId?.toString(),
    ],
    queryFn: async () => {
      console.log("useProfileWithFallback querying:", {
        handle,
        address: address?.toString(),
        tokenId: tokenId?.toString(),
        tokenURI:
          typeof tokenURI === "string"
            ? tokenURI.substring(0, 50) + "..."
            : tokenURI,
      });

      // Try API first
      try {
        const apiProfile = await getProfileByHandle(handle);
        if (apiProfile) {
          console.log("Found profile in API:", apiProfile);
          return apiProfile;
        }
      } catch (err) {
        console.log("API profile not found, falling back to on-chain");
      }

      // Fallback: construct profile from on-chain data
      if (!address || tokenId === undefined || !tokenURI) {
        console.log("Missing on-chain data:", {
          address: address?.toString() || "none",
          tokenId: tokenId?.toString() || "none",
          hasTokenURI: !!tokenURI,
        });
        return null;
      }

      // Parse metadata from tokenURI
      let metadata: any = {};
      try {
        if (typeof tokenURI === "string") {
          // Handle malformed URI with ipfs:// prefix
          let cleanURI = tokenURI;
          if (tokenURI.startsWith("ipfs://data:application/json;base64,")) {
            cleanURI = tokenURI.replace("ipfs://", "");
          }

          if (cleanURI.startsWith("data:application/json;base64,")) {
            const base64Data = cleanURI.replace(
              "data:application/json;base64,",
              ""
            );
            const jsonString = Buffer.from(base64Data, "base64").toString(
              "utf-8"
            );
            metadata = JSON.parse(jsonString);
            console.log("Parsed metadata:", metadata);
          } else if (cleanURI.startsWith("ipfs://")) {
            // Could fetch from IPFS here in production
            console.warn("IPFS metadata not yet supported");
          }
        }
      } catch (err) {
        console.error("Failed to parse metadata:", err);
      }

      // Extract social links from attributes array if present
      let bio = metadata.description || metadata.bio || "";
      let twitter = metadata.social_links?.twitter;
      let github = metadata.social_links?.github;
      let website = metadata.social_links?.website;

      if (metadata.attributes && Array.isArray(metadata.attributes)) {
        for (const attr of metadata.attributes) {
          if (attr.trait_type === "Twitter") twitter = attr.value;
          if (attr.trait_type === "GitHub") github = attr.value;
          if (attr.trait_type === "Website") website = attr.value;
        }
      }

      // Construct profile from on-chain data matching API schema
      const profile: Profile = {
        handle,
        address: address as string,
        token_id: Number(tokenId),
        metadata_uri: tokenURI as string,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        bio,
        avatar: metadata.image || metadata.avatar || undefined,
        social_links: {
          twitter,
          github,
          website,
        },
      };

      console.log("Constructed profile from on-chain:", profile);
      return profile;
    },
    // Wait for on-chain data to load before trying to fetch
    enabled: !!handle && !isLoadingOnChain,
    staleTime: 30000, // 30 seconds
    retry: false, // Don't retry, we have fallback logic
  });
}
