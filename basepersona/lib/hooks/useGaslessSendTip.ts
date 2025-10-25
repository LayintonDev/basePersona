/**
 * Gasless Tip Sending Hook
 *
 * Intelligently routes transactions:
 * - Smart Wallets (Coinbase) → Paymaster
 * - Regular EOA Wallets → Relayer service
 */

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useSendTip } from "@/lib/contracts/tipVault";
import {
  executeGaslessTip,
  isSmartAccount,
  type RelayerResponse,
  type SendTipSignatureData,
} from "@/lib/services/gaslessService";
import { Address } from "viem";

export type GaslessMethod = "paymaster" | "relayer" | "unknown";

export interface UseGaslessSendTipReturn {
  sendTip: (
    recipient: Address,
    amount: string,
    message: string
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

export function useGaslessSendTip(): UseGaslessSendTipReturn {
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
  const directTip = useSendTip();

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

  // Monitor direct tip status (paymaster method)
  useEffect(() => {
    if (method === "paymaster") {
      setIsPending(directTip.isPending);
      setIsConfirming(directTip.isConfirming);
      setIsConfirmed(directTip.isConfirmed);
      setError(directTip.error);
      if (directTip.hash) {
        setTxHash(directTip.hash);
      }
    }
  }, [
    method,
    directTip.isPending,
    directTip.isConfirming,
    directTip.isConfirmed,
    directTip.error,
    directTip.hash,
  ]);

  const sendTip = async (
    recipient: Address,
    amount: string,
    message: string = ""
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
          directTip.sendTip(recipient, amount, message);
          return;
        }
      }

      if (method === "paymaster") {
        // Smart Wallet: Use direct transaction (paymaster handles gas)
        directTip.sendTip(recipient, amount, message);
      } else {
        // Regular EOA: Use relayer service
        setIsConfirming(true);

        // Note: We need to resolve the handle from the recipient address
        // For now, we'll pass the address as a string
        // TODO: Add a function to resolve address to handle
        const result = await executeGaslessTip(
          address,
          recipient, // This should be a handle, but we're using address for now
          amount,
          message,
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
      console.error("Gasless tip failed:", err);
      setError(err instanceof Error ? err : new Error("Failed to send tip"));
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
    sendTip,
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
