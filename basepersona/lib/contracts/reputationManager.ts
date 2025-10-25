// ReputationManager Contract Interactions

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { Address } from "viem";

// ReputationManager ABI - minimal interface
const REPUTATION_MANAGER_ABI = [
  {
    inputs: [
      { name: "user", type: "address" },
      { name: "badgeId", type: "uint256" },
    ],
    name: "awardBadge",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { name: "user", type: "address" },
      { name: "change", type: "int256" },
      { name: "reason", type: "string" },
    ],
    name: "updateReputation",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ name: "user", type: "address" }],
    name: "getReputation",
    outputs: [{ name: "", type: "int256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { name: "user", type: "address" },
      { name: "badgeId", type: "uint256" },
    ],
    name: "hasBadge",
    outputs: [{ name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "user", type: "address" }],
    name: "getBadgeCount",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

const REPUTATION_MANAGER_ADDRESS = process.env
  .NEXT_PUBLIC_REPUTATION_MANAGER_ADDRESS as Address;

/**
 * Hook to get user's reputation score
 */
export function useGetReputation(address?: Address) {
  return useReadContract({
    address: REPUTATION_MANAGER_ADDRESS,
    abi: REPUTATION_MANAGER_ABI,
    functionName: "getReputation",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      staleTime: 30000, // 30 seconds
    },
  });
}

/**
 * Hook to check if user has a specific badge
 */
export function useHasBadge(address?: Address, badgeId?: number) {
  return useReadContract({
    address: REPUTATION_MANAGER_ADDRESS,
    abi: REPUTATION_MANAGER_ABI,
    functionName: "hasBadge",
    args:
      address && badgeId !== undefined ? [address, BigInt(badgeId)] : undefined,
    query: {
      enabled: !!address && badgeId !== undefined,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      staleTime: 30000, // 30 seconds
    },
  });
}

/**
 * Hook to get user's total badge count
 */
export function useGetBadgeCount(address?: Address) {
  return useReadContract({
    address: REPUTATION_MANAGER_ADDRESS,
    abi: REPUTATION_MANAGER_ABI,
    functionName: "getBadgeCount",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      staleTime: 30000, // 30 seconds
    },
  });
}

/**
 * Hook to award a badge (with paymaster support)
 * For Smart Wallets, this will automatically use Coinbase Paymaster
 */
export function useAwardBadge() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const awardBadge = (userAddress: Address, badgeId: number) => {
    writeContract({
      address: REPUTATION_MANAGER_ADDRESS,
      abi: REPUTATION_MANAGER_ABI,
      functionName: "awardBadge",
      args: [userAddress, BigInt(badgeId)],
    });
  };

  const receipt = useWaitForTransactionReceipt({
    hash,
  });

  return {
    awardBadge,
    hash,
    isPending,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    error: error || receipt.error,
  };
}

/**
 * Hook to update reputation (with paymaster support)
 * For Smart Wallets, this will automatically use Coinbase Paymaster
 */
export function useUpdateReputation() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const updateReputation = (
    userAddress: Address,
    change: number,
    reason: string
  ) => {
    writeContract({
      address: REPUTATION_MANAGER_ADDRESS,
      abi: REPUTATION_MANAGER_ABI,
      functionName: "updateReputation",
      args: [userAddress, BigInt(change), reason],
    });
  };

  const receipt = useWaitForTransactionReceipt({
    hash,
  });

  return {
    updateReputation,
    hash,
    isPending,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    error: error || receipt.error,
  };
}
