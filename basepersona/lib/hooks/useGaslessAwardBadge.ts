/**
 * Gasless Badge Award Hook
 *
 * Intelligently routes transactions:
 * - Smart Wallets (Coinbase) → Paymaster
 * - Regular EOA Wallets → Relayer service
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useAwardBadge } from "@/lib/contracts/reputationManager";
import {
  executeGaslessAwardBadge,
  isSmartAccount,
  type RelayerResponse,
} from "@/lib/services/gaslessService";
import { Address } from "viem";

export type GaslessMethod = "paymaster" | "relayer" | "unknown";

export interface UseGaslessAwardBadgeReturn {
  awardBadge: (userAddress: Address, badgeId: number) => Promise<void>;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash?: string;
  method: GaslessMethod;
  relayerResponse?: RelayerResponse;
  reset: () => void;
}

export function useGaslessAwardBadge(): UseGaslessAwardBadgeReturn {
  const { address, connector } = useAccount();
  const [method, setMethod] = useState<GaslessMethod>("unknown");
  const [isPending, setIsPending] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [txHash, setTxHash] = useState<string | undefined>();
  const [relayerResponse, setRelayerResponse] = useState<
    RelayerResponse | undefined
  >();

  // Hook for direct transaction (Smart Wallet with Paymaster)
  const directAwardBadge = useAwardBadge();

  // Detect wallet type on mount/change
  useEffect(() => {
    async function detectWalletType() {
      if (!address || !connector) {
        setMethod("unknown");
        return;
      }

      const isSmartWallet = await isSmartAccount(address, connector);
      setMethod(isSmartWallet ? "paymaster" : "relayer");
    }

    detectWalletType();
  }, [address, connector]);

  // Monitor direct award badge status (paymaster method)
  useEffect(() => {
    if (method === "paymaster") {
      setIsPending(directAwardBadge.isPending);
      setIsConfirming(directAwardBadge.isConfirming);
      setIsConfirmed(directAwardBadge.isConfirmed);
      setError(directAwardBadge.error);
      if (directAwardBadge.hash) {
        setTxHash(directAwardBadge.hash);
      }
    }
  }, [
    method,
    directAwardBadge.isPending,
    directAwardBadge.isConfirming,
    directAwardBadge.isConfirmed,
    directAwardBadge.error,
    directAwardBadge.hash,
  ]);

  const awardBadge = async (userAddress: Address, badgeId: number) => {
    if (!address) {
      setError(new Error("Wallet not connected"));
      return;
    }

    try {
      setError(null);
      setIsPending(true);

      // Determine method if not already detected
      if (method === "unknown") {
        const isSmartWallet = await isSmartAccount(address, connector);
        const detectedMethod = isSmartWallet ? "paymaster" : "relayer";
        setMethod(detectedMethod);

        if (detectedMethod === "paymaster") {
          // Use direct transaction with paymaster
          directAwardBadge.awardBadge(userAddress, badgeId);
          return;
        }
      }

      if (method === "paymaster") {
        // Smart Wallet: Use direct transaction (paymaster handles gas)
        directAwardBadge.awardBadge(userAddress, badgeId);
      } else {
        // Regular EOA: Use relayer service
        setIsConfirming(true);

        const result = await executeGaslessAwardBadge(
          address,
          userAddress,
          badgeId,
          connector
        );

        if (result.method === "relayer" && result.relayerResponse) {
          setRelayerResponse(result.relayerResponse);
          setTxHash(result.relayerResponse.txHash);
          setIsConfirmed(true);
        }

        setIsConfirming(false);
        setIsPending(false);
      }
    } catch (err) {
      console.error("Gasless award badge failed:", err);
      setError(err instanceof Error ? err : new Error("Failed to award badge"));
      setIsPending(false);
      setIsConfirming(false);
    }
  };

  const reset = () => {
    setIsPending(false);
    setIsConfirming(false);
    setIsConfirmed(false);
    setError(null);
    setTxHash(undefined);
    setRelayerResponse(undefined);
  };

  return {
    awardBadge,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    txHash,
    method,
    relayerResponse,
    reset,
  };
}
