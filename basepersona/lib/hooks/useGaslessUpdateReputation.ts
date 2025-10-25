/**
 * Gasless Reputation Update Hook
 *
 * Intelligently routes transactions:
 * - Smart Wallets (Coinbase) → Paymaster
 * - Regular EOA Wallets → Relayer service
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useUpdateReputation } from "@/lib/contracts/reputationManager";
import {
  executeGaslessUpdateReputation,
  isSmartAccount,
  type RelayerResponse,
} from "@/lib/services/gaslessService";
import { Address } from "viem";

export type GaslessMethod = "paymaster" | "relayer" | "unknown";

export interface UseGaslessUpdateReputationReturn {
  updateReputation: (
    userAddress: Address,
    change: number,
    reason: string
  ) => Promise<void>;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash?: string;
  method: GaslessMethod;
  relayerResponse?: RelayerResponse;
  reset: () => void;
}

export function useGaslessUpdateReputation(): UseGaslessUpdateReputationReturn {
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
  const directUpdateReputation = useUpdateReputation();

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

  // Monitor direct reputation update status (paymaster method)
  useEffect(() => {
    if (method === "paymaster") {
      setIsPending(directUpdateReputation.isPending);
      setIsConfirming(directUpdateReputation.isConfirming);
      setIsConfirmed(directUpdateReputation.isConfirmed);
      setError(directUpdateReputation.error);
      if (directUpdateReputation.hash) {
        setTxHash(directUpdateReputation.hash);
      }
    }
  }, [
    method,
    directUpdateReputation.isPending,
    directUpdateReputation.isConfirming,
    directUpdateReputation.isConfirmed,
    directUpdateReputation.error,
    directUpdateReputation.hash,
  ]);

  const updateReputation = async (
    userAddress: Address,
    change: number,
    reason: string
  ) => {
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
          directUpdateReputation.updateReputation(userAddress, change, reason);
          return;
        }
      }

      if (method === "paymaster") {
        // Smart Wallet: Use direct transaction (paymaster handles gas)
        directUpdateReputation.updateReputation(userAddress, change, reason);
      } else {
        // Regular EOA: Use relayer service
        setIsConfirming(true);

        const result = await executeGaslessUpdateReputation(
          address,
          userAddress,
          change,
          reason,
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
      console.error("Gasless reputation update failed:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to update reputation")
      );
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
    updateReputation,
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
