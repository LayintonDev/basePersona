// TipVault Contract Interactions

import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { Address, parseEther } from "viem";

// TipVault ABI - minimal interface for sending tips
const TIP_VAULT_ABI = [
  {
    inputs: [
      { name: "recipient", type: "address" },
      { name: "message", type: "string" },
    ],
    name: "sendTip",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ name: "user", type: "address" }],
    name: "getTotalTipsReceived",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ name: "user", type: "address" }],
    name: "getTotalTipsSent",
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

const TIP_VAULT_ADDRESS = process.env.NEXT_PUBLIC_TIP_VAULT_ADDRESS as Address;

/**
 * Hook to get total tips received by an address
 */
export function useGetTotalTipsReceived(address?: Address) {
  return useReadContract({
    address: TIP_VAULT_ADDRESS,
    abi: TIP_VAULT_ABI,
    functionName: "getTotalTipsReceived",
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
 * Hook to get total tips sent by an address
 */
export function useGetTotalTipsSent(address?: Address) {
  return useReadContract({
    address: TIP_VAULT_ADDRESS,
    abi: TIP_VAULT_ABI,
    functionName: "getTotalTipsSent",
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
 * Hook to send a tip (with paymaster support)
 * For Smart Wallets, this will automatically use Coinbase Paymaster
 */
export function useSendTip() {
  const { writeContract, data: hash, isPending, error } = useWriteContract();

  const sendTip = (
    recipient: Address,
    amount: string,
    message: string = ""
  ) => {
    writeContract({
      address: TIP_VAULT_ADDRESS,
      abi: TIP_VAULT_ABI,
      functionName: "sendTip",
      args: [recipient, message],
      value: parseEther(amount), // Convert ETH string to wei
    });
  };

  const receipt = useWaitForTransactionReceipt({
    hash,
  });

  return {
    sendTip,
    hash,
    isPending,
    isConfirming: receipt.isLoading,
    isConfirmed: receipt.isSuccess,
    error: error || receipt.error,
  };
}
