// HandleRegistry Contract Interactions

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { Address } from "viem";
import HandleRegistryABI from "@/abis/HandleRegistry.json";

const HANDLE_REGISTRY_ADDRESS = process.env
  .NEXT_PUBLIC_HANDLE_REGISTRY_ADDRESS as Address;

/**
 * Hook to get handle for an address
 */
export function useGetHandleForAddress(address?: Address) {
  return useReadContract({
    address: HANDLE_REGISTRY_ADDRESS,
    abi: HandleRegistryABI.abi,
    functionName: "ownerHandle",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      staleTime: 0, // Always consider data stale
    },
  });
}

/**
 * Hook to get address for a handle
 */
export function useGetAddressForHandle(handle?: string) {
  return useReadContract({
    address: HANDLE_REGISTRY_ADDRESS,
    abi: HandleRegistryABI.abi,
    functionName: "resolveHandle",
    args: handle ? [handle] : undefined,
    query: {
      enabled: !!handle && handle.length > 0,
    },
  });
}

/**
 * Hook to check if handle is available
 */
export function useIsHandleAvailable(handle?: string) {
  return useReadContract({
    address: HANDLE_REGISTRY_ADDRESS,
    abi: HandleRegistryABI.abi,
    functionName: "isHandleAvailable",
    args: handle ? [handle] : undefined,
    query: {
      enabled: !!handle && handle.length > 0,
    },
  });
}

/**
 * Hook to claim a handle
 */
export function useClaimHandle() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const claimHandle = (handle: string, metadataCID: string = "") => {
    writeContract({
      address: HANDLE_REGISTRY_ADDRESS,
      abi: HandleRegistryABI.abi,
      functionName: "claimHandle",
      args: [handle, metadataCID],
    });
  };

  const receipt = useWaitForTransactionReceipt({
    hash,
  });

  return {
    claimHandle,
    hash,
    isPending,
    error,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    receipt: receipt.data,
  };
}
