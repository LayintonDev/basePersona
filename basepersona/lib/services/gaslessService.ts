/**
 * Gasless Transaction Service
 *
 * Dual approach for gasless transactions:
 * 1. Coinbase Paymaster for Smart Wallet users (ERC-4337)
 * 2. Relayer service as fallback for regular EOA wallets
 *
 * Supports all BasePersona contracts:
 * - HandleRegistry (claim handles)
 * - ProfileSBT (mint profiles)
 * - TipVault (send tips)
 * - ReputationManager (update reputation)
 */

import { Address } from "viem";
import { Connector } from "wagmi";

// ============================================================================
// Type Definitions
// ============================================================================

export interface BaseSignatureData {
  timestamp: number;
  nonce: string;
  signature: string;
}

export interface ClaimSignatureData extends BaseSignatureData {
  handle: string;
  metadataCID: string;
}

export interface MintProfileSignatureData extends BaseSignatureData {
  to: Address;
  metadataCID: string;
}

export interface SendTipSignatureData extends BaseSignatureData {
  toHandle: string;
  amount: string; // Wei as string
  message: string;
}

export interface UpdateReputationSignatureData extends BaseSignatureData {
  targetAddress: Address;
  category: string;
  score: number;
  comment: string;
}

export interface RelayerResponse {
  success: boolean;
  txHash: string;
  message: string;
  status: string;
  explorer?: string;
  error?: string;
}

export type ContractOperation =
  | "claimHandle"
  | "mintProfile"
  | "sendTip"
  | "updateReputation";

// ============================================================================
// Wallet Detection
// ============================================================================

/**
 * Check if wallet is a Coinbase Smart Wallet
 */
export function isCoinbaseSmartWallet(connector?: Connector): boolean {
  if (!connector) return false;

  // Check connector type
  const connectorName = connector.name?.toLowerCase() || "";
  const connectorId = connector.id?.toLowerCase() || "";

  return (
    connectorName.includes("coinbase") ||
    connectorId.includes("coinbase") ||
    connectorId.includes("smart")
  );
}

/**
 * Check if wallet supports ERC-4337 (Smart Account)
 */
export async function isSmartAccount(
  address: Address,
  connector?: Connector
): Promise<boolean> {
  // First check if it's Coinbase Smart Wallet
  if (isCoinbaseSmartWallet(connector)) {
    return true;
  }

  // Additional check: does the address have code (contract-based wallet)?
  try {
    if (typeof window !== "undefined" && window.ethereum) {
      const code = await window.ethereum.request({
        method: "eth_getCode",
        params: [address, "latest"],
      });
      // If code exists and is not just "0x", it's a contract wallet
      return code && code !== "0x" && code.length > 2;
    }
  } catch (error) {
    console.warn("Failed to check if address is smart account:", error);
  }

  return false;
}

/**
 * Generate EIP-191 message for relayer signature
 */
export function generateClaimMessage(
  handle: string,
  metadataCID: string,
  timestamp: number,
  nonce: string
): string {
  return `Claim Basename: ${handle}\nMetadata CID: ${metadataCID}\nTimestamp: ${timestamp}\nNonce: ${nonce}`;
}

/**
 * Sign message for relayer (EIP-191)
 */
export async function signClaimMessage(
  address: Address,
  handle: string,
  metadataCID: string = ""
): Promise<ClaimSignatureData> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No Web3 provider found");
  }

  // Generate nonce and timestamp
  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomUUID();

  // Create message
  const message = generateClaimMessage(handle, metadataCID, timestamp, nonce);

  // Request signature
  const signature = await window.ethereum.request({
    method: "personal_sign",
    params: [message, address],
  });

  return {
    handle,
    metadataCID,
    timestamp,
    nonce,
    signature: signature as string,
  };
}

/**
 * Submit claim to relayer service
 */
export async function submitClaimToRelayer(
  signatureData: ClaimSignatureData
): Promise<RelayerResponse> {
  const relayerUrl =
    process.env.NEXT_PUBLIC_RELAYER_URL || "http://localhost:3001";

  const response = await fetch(`${relayerUrl}/v1/relayer/claim`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(signatureData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `Relayer request failed: ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Main gasless claim handler
 * Decides whether to use Paymaster or Relayer based on wallet type
 */
export async function executeGaslessClaim(
  address: Address,
  handle: string,
  metadataCID: string = "",
  connector?: Connector
): Promise<{
  method: "paymaster" | "relayer";
  txHash?: string;
  signatureData?: ClaimSignatureData;
  relayerResponse?: RelayerResponse;
}> {
  // Check if wallet is Smart Account (use Paymaster)
  const isSmartWallet = await isSmartAccount(address, connector);

  if (isSmartWallet) {
    // Smart Wallet: Use Paymaster (transaction will be handled by wagmi with paymaster config)
    return {
      method: "paymaster",
      // Transaction will be executed directly by wagmi hooks with paymaster
    };
  } else {
    // Regular EOA: Use Relayer service
    const signatureData = await signClaimMessage(address, handle, metadataCID);
    const relayerResponse = await submitClaimToRelayer(signatureData);

    return {
      method: "relayer",
      txHash: relayerResponse.txHash,
      signatureData,
      relayerResponse,
    };
  }
}

// ============================================================================
// ProfileSBT Operations
// ============================================================================

/**
 * Generate message for profile minting
 */
export function generateMintProfileMessage(
  to: Address,
  metadataCID: string,
  timestamp: number,
  nonce: string
): string {
  return `Mint Profile\nTo: ${to}\nMetadata CID: ${metadataCID}\nTimestamp: ${timestamp}\nNonce: ${nonce}`;
}

/**
 * Sign message for profile minting
 */
export async function signMintProfileMessage(
  address: Address,
  metadataCID: string
): Promise<MintProfileSignatureData> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No Web3 provider found");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomUUID();
  const message = generateMintProfileMessage(
    address,
    metadataCID,
    timestamp,
    nonce
  );

  const signature = await window.ethereum.request({
    method: "personal_sign",
    params: [message, address],
  });

  return {
    to: address,
    metadataCID,
    timestamp,
    nonce,
    signature: signature as string,
  };
}

/**
 * Submit profile mint to relayer
 */
export async function submitMintProfileToRelayer(
  signatureData: MintProfileSignatureData
): Promise<RelayerResponse> {
  const relayerUrl =
    process.env.NEXT_PUBLIC_RELAYER_URL || "http://localhost:3001";

  const response = await fetch(`${relayerUrl}/v1/relayer/profile`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(signatureData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `Relayer request failed: ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Execute gasless profile mint
 */
export async function executeGaslessMintProfile(
  address: Address,
  metadataCID: string,
  connector?: Connector
): Promise<{
  method: "paymaster" | "relayer";
  txHash?: string;
  signatureData?: MintProfileSignatureData;
  relayerResponse?: RelayerResponse;
}> {
  const isSmartWallet = await isSmartAccount(address, connector);

  if (isSmartWallet) {
    return { method: "paymaster" };
  } else {
    const signatureData = await signMintProfileMessage(address, metadataCID);
    const relayerResponse = await submitMintProfileToRelayer(signatureData);

    return {
      method: "relayer",
      txHash: relayerResponse.txHash,
      signatureData,
      relayerResponse,
    };
  }
}

// ============================================================================
// TipVault Operations
// ============================================================================

/**
 * Generate message for sending tip
 */
export function generateSendTipMessage(
  toHandle: string,
  amount: string,
  message: string,
  timestamp: number,
  nonce: string
): string {
  return `Send Tip\nTo: ${toHandle}\nAmount: ${amount} wei\nMessage: ${message}\nTimestamp: ${timestamp}\nNonce: ${nonce}`;
}

/**
 * Sign message for sending tip
 */
export async function signSendTipMessage(
  address: Address,
  toHandle: string,
  amount: string,
  message: string = ""
): Promise<SendTipSignatureData> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No Web3 provider found");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomUUID();
  const signMessage = generateSendTipMessage(
    toHandle,
    amount,
    message,
    timestamp,
    nonce
  );

  const signature = await window.ethereum.request({
    method: "personal_sign",
    params: [signMessage, address],
  });

  return {
    toHandle,
    amount,
    message,
    timestamp,
    nonce,
    signature: signature as string,
  };
}

/**
 * Submit tip to relayer
 */
export async function submitTipToRelayer(
  signatureData: SendTipSignatureData
): Promise<RelayerResponse> {
  const relayerUrl =
    process.env.NEXT_PUBLIC_RELAYER_URL || "http://localhost:3001";

  const response = await fetch(`${relayerUrl}/v1/relayer/tip`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(signatureData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `Relayer request failed: ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Execute gasless tip
 */
export async function executeGaslessTip(
  address: Address,
  toHandle: string,
  amount: string,
  message: string = "",
  connector?: Connector
): Promise<{
  method: "paymaster" | "relayer";
  txHash?: string;
  signatureData?: SendTipSignatureData;
  relayerResponse?: RelayerResponse;
}> {
  const isSmartWallet = await isSmartAccount(address, connector);

  if (isSmartWallet) {
    return { method: "paymaster" };
  } else {
    const signatureData = await signSendTipMessage(
      address,
      toHandle,
      amount,
      message
    );
    const relayerResponse = await submitTipToRelayer(signatureData);

    return {
      method: "relayer",
      txHash: relayerResponse.txHash,
      signatureData,
      relayerResponse,
    };
  }
}

// ============================================================================
// Reputation Operations
// ============================================================================

/**
 * Generate message for awarding badge
 */
export function generateAwardBadgeMessage(
  userAddress: Address,
  badgeId: number,
  timestamp: number,
  nonce: string
): string {
  return `Award Badge\nUser: ${userAddress}\nBadge ID: ${badgeId}\nTimestamp: ${timestamp}\nNonce: ${nonce}`;
}

/**
 * Sign message for awarding badge
 */
export async function signAwardBadgeMessage(
  address: Address,
  userAddress: Address,
  badgeId: number
): Promise<BaseSignatureData & { userAddress: Address; badgeId: number }> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No Web3 provider found");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomUUID();
  const signMessage = generateAwardBadgeMessage(
    userAddress,
    badgeId,
    timestamp,
    nonce
  );

  const signature = await window.ethereum.request({
    method: "personal_sign",
    params: [signMessage, address],
  });

  return {
    userAddress,
    badgeId,
    timestamp,
    nonce,
    signature: signature as string,
  };
}

/**
 * Submit award badge to relayer
 */
export async function submitAwardBadgeToRelayer(
  signatureData: BaseSignatureData & { userAddress: Address; badgeId: number }
): Promise<RelayerResponse> {
  const relayerUrl =
    process.env.NEXT_PUBLIC_RELAYER_URL || "http://localhost:3001";

  const response = await fetch(`${relayerUrl}/v1/relayer/award-badge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(signatureData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `Relayer request failed: ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Execute gasless badge award
 */
export async function executeGaslessAwardBadge(
  address: Address,
  userAddress: Address,
  badgeId: number,
  connector?: Connector
): Promise<{
  method: "paymaster" | "relayer";
  txHash?: string;
  relayerResponse?: RelayerResponse;
}> {
  const isSmartWallet = await isSmartAccount(address, connector);

  if (isSmartWallet) {
    return { method: "paymaster" };
  } else {
    const signatureData = await signAwardBadgeMessage(
      address,
      userAddress,
      badgeId
    );
    const relayerResponse = await submitAwardBadgeToRelayer(signatureData);

    return {
      method: "relayer",
      txHash: relayerResponse.txHash,
      relayerResponse,
    };
  }
}

/**
 * Generate message for updating reputation
 */
export function generateUpdateReputationMessage(
  userAddress: Address,
  change: number,
  reason: string,
  timestamp: number,
  nonce: string
): string {
  return `Update Reputation\nUser: ${userAddress}\nChange: ${change}\nReason: ${reason}\nTimestamp: ${timestamp}\nNonce: ${nonce}`;
}

/**
 * Sign message for updating reputation
 */
export async function signUpdateReputationMessage(
  address: Address,
  userAddress: Address,
  change: number,
  reason: string
): Promise<
  BaseSignatureData & { userAddress: Address; change: number; reason: string }
> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No Web3 provider found");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const nonce = crypto.randomUUID();
  const signMessage = generateUpdateReputationMessage(
    userAddress,
    change,
    reason,
    timestamp,
    nonce
  );

  const signature = await window.ethereum.request({
    method: "personal_sign",
    params: [signMessage, address],
  });

  return {
    userAddress,
    change,
    reason,
    timestamp,
    nonce,
    signature: signature as string,
  };
}

/**
 * Submit reputation update to relayer
 */
export async function submitUpdateReputationToRelayer(
  signatureData: BaseSignatureData & {
    userAddress: Address;
    change: number;
    reason: string;
  }
): Promise<RelayerResponse> {
  const relayerUrl =
    process.env.NEXT_PUBLIC_RELAYER_URL || "http://localhost:3001";

  const response = await fetch(`${relayerUrl}/v1/relayer/update-reputation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(signatureData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error || `Relayer request failed: ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Execute gasless reputation update
 */
export async function executeGaslessUpdateReputation(
  address: Address,
  userAddress: Address,
  change: number,
  reason: string,
  connector?: Connector
): Promise<{
  method: "paymaster" | "relayer";
  txHash?: string;
  relayerResponse?: RelayerResponse;
}> {
  const isSmartWallet = await isSmartAccount(address, connector);

  if (isSmartWallet) {
    return { method: "paymaster" };
  } else {
    const signatureData = await signUpdateReputationMessage(
      address,
      userAddress,
      change,
      reason
    );
    const relayerResponse = await submitUpdateReputationToRelayer(
      signatureData
    );

    return {
      method: "relayer",
      txHash: relayerResponse.txHash,
      relayerResponse,
    };
  }
}

/**
 * Get wallet type description for UI
 */
export function getWalletTypeDescription(connector?: Connector): string {
  if (isCoinbaseSmartWallet(connector)) {
    return "Coinbase Smart Wallet (Gasless via Paymaster)";
  }
  return "Regular Wallet (Gasless via Relayer)";
}
