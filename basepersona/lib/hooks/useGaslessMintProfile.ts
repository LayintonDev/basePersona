/**
 * Gasless Profile Minting Hook
 *
 * Intelligently routes transactions:
 * - Smart Wallets (Coinbase) → Paymaster
 * - Regular EOA Wallets → Relayer service
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useMintProfile } from "@/lib/contracts/profileSBT";
import {
  executeGaslessMintProfile,
  isSmartAccount,
  type RelayerResponse,
} from "@/lib/services/gaslessService";
import { Address } from "viem";

export type GaslessMethod = "paymaster" | "relayer" | "unknown";

export interface UseGaslessMintProfileReturn {
  mintProfile: (to: Address, metadataCID: string) => Promise<void>;
  isPending: boolean;
  isConfirming: boolean;
  isConfirmed: boolean;
  error: Error | null;
  txHash?: string;
  method: GaslessMethod;
  relayerResponse?: RelayerResponse;
  reset: () => void;
}

export function useGaslessMintProfile(): UseGaslessMintProfileReturn {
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
  const directMint = useMintProfile();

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

  // Monitor direct mint status (paymaster method)
  useEffect(() => {
    if (method === "paymaster") {
      setIsPending(directMint.isPending);
      setIsConfirming(directMint.isConfirming);
      setIsConfirmed(directMint.isConfirmed);
      setError(directMint.error);
      if (directMint.hash) {
        setTxHash(directMint.hash);
      }
    }
  }, [
    method,
    directMint.isPending,
    directMint.isConfirming,
    directMint.isConfirmed,
    directMint.error,
    directMint.hash,
  ]);

  const mintProfile = async (to: Address, metadataCID: string) => {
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
          directMint.mintProfile(to, metadataCID);
          return;
        }
      }

      if (method === "paymaster") {
        // Smart Wallet: Use direct transaction (paymaster handles gas)
        directMint.mintProfile(to, metadataCID);
      } else {
        // Regular EOA: Use relayer service
        setIsConfirming(true);

        const result = await executeGaslessMintProfile(
          to,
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
      console.error("Gasless mint profile failed:", err);
      setError(
        err instanceof Error ? err : new Error("Failed to mint profile")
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
    mintProfile,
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
