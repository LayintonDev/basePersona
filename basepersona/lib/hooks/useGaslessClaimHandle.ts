/**
 * Gasless Handle Claim Hook
 *
 * Intelligently routes transactions:
 * - Smart Wallets (Coinbase) → Paymaster
 * - Regular EOA Wallets → Relayer service
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useClaimHandle } from "@/lib/contracts/handleRegistry";
import {
  executeGaslessClaim,
  isCoinbaseSmartWallet,
  isSmartAccount,
  type RelayerClaimResponse,
} from "@/lib/services/gaslessService";
import { Address } from "viem";

export type GaslessMethod = "paymaster" | "relayer" | "unknown";

export interface UseGasslessClaimHandleReturn {
  claimHandle: (handle: string, metadataCID?: string) => Promise<void>;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash?: string;
  method: GaslessMethod;
  relayerResponse?: RelayerClaimResponse;
  reset: () => void;
}

export function useGaslessClaimHandle(): UseGasslessClaimHandleReturn {
  const { address, connector } = useAccount();
  const [method, setMethod] = useState<GaslessMethod>("unknown");
  const [isPending, setIsPending] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [txHash, setTxHash] = useState<string | undefined>();
  const [relayerResponse, setRelayerResponse] = useState<
    RelayerClaimResponse | undefined
  >();

  // Hook for direct transaction (Smart Wallet with Paymaster)
  const directClaim = useClaimHandle();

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

  // Monitor direct claim status (paymaster method)
  useEffect(() => {
    if (method === "paymaster") {
      setIsPending(directClaim.isPending);
      setIsConfirming(directClaim.isConfirming);
      setIsConfirmed(directClaim.isConfirmed);
      setError(directClaim.error);
      if (directClaim.hash) {
        setTxHash(directClaim.hash);
      }
    }
  }, [
    method,
    directClaim.isPending,
    directClaim.isConfirming,
    directClaim.isConfirmed,
    directClaim.error,
    directClaim.hash,
  ]);

  const claimHandle = async (handle: string, metadataCID: string = "") => {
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
          directClaim.claimHandle(handle, metadataCID);
          return;
        }
      }

      if (method === "paymaster") {
        // Smart Wallet: Use direct transaction (paymaster handles gas)
        directClaim.claimHandle(handle, metadataCID);
      } else {
        // Regular EOA: Use relayer service
        setIsConfirming(true);

        const result = await executeGaslessClaim(
          address,
          handle,
          metadataCID,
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
      console.error("Gasless claim failed:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to claim handle")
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
    claimHandle,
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
