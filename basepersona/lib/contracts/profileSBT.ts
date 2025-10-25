// ProfileSBT Contract Interactions

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { Address } from "viem";
import ProfileSBTABI from "@/abis/ProfileSBT.json";

const PROFILE_SBT_ADDRESS = process.env
  .NEXT_PUBLIC_PROFILE_SBT_ADDRESS as Address;

/**
 * Hook to get profile token ID for an address
 */
export function useGetTokenIdForAddress(address?: Address) {
  return useReadContract({
    address: PROFILE_SBT_ADDRESS,
    abi: ProfileSBTABI.abi,
    functionName: "tokenOfOwner",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });
}

/**
 * Hook to check if address has a profile
 */
export function useHasProfile(address?: Address) {
  return useReadContract({
    address: PROFILE_SBT_ADDRESS,
    abi: ProfileSBTABI.abi,
    functionName: "hasProfile",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });
}

/**
 * Hook to get token URI (metadata)
 */
export function useTokenURI(tokenId?: bigint) {
  return useReadContract({
    address: PROFILE_SBT_ADDRESS,
    abi: ProfileSBTABI.abi,
    functionName: "tokenURI",
    args: tokenId !== undefined ? [tokenId] : undefined,
    query: {
      enabled: tokenId !== undefined,
    },
  });
}

/**
 * Hook to mint a profile SBT
 */
export function useMintProfile() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const mintProfile = (to: Address, metadataCID: string) => {
    writeContract({
      address: PROFILE_SBT_ADDRESS,
      abi: ProfileSBTABI.abi,
      functionName: "mintProfile",
      args: [to, metadataCID],
    });
  };

  const receiptQuery = useWaitForTransactionReceipt({
    hash,
    query: {
      enabled: !!hash,
    },
  });

  const {
    isLoading: isConfirming,
    isSuccess: isConfirmed,
    isError: isReceiptError,
    data: receipt,
    error: receiptError,
    status: receiptStatus,
  } = receiptQuery;

  console.log("useMintProfile state:", {
    hash,
    isPending,
    isConfirming,
    isConfirmed,
    isReceiptError,
    receiptStatus,
    receipt,
    error,
    receiptError: receiptError?.message,
    fullReceiptError: receiptError,
  });

  return {
    mintProfile,
    hash,
    isPending,
    error,
    isConfirming,
    isConfirmed,
    receipt,
  };
}

/**
 * Hook to update profile metadata
 */
export function useUpdateMetadata() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const updateMetadata = (tokenId: bigint, metadataCID: string) => {
    writeContract({
      address: PROFILE_SBT_ADDRESS,
      abi: ProfileSBTABI.abi,
      functionName: "updateMetadata",
      args: [tokenId, metadataCID],
    });
  };

  const receipt = useWaitForTransactionReceipt({
    hash,
  });

  return {
    updateMetadata,
    hash,
    isPending,
    error,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    receipt: receipt.data,
  };
}
