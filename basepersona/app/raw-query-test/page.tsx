"use client";

import { useAccount } from "wagmi";
import { useBasename } from "@/lib/hooks/useBasename";
import { useReadContract } from "wagmi";
import HandleRegistryABI from "@/abis/HandleRegistry.json";
import ProfileSBTABI from "@/abis/ProfileSBT.json";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const HANDLE_REGISTRY = "0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641";
const PROFILE_SBT = "0xb12218b2DFBa753Ed73C0d017a59806301dD774a";

export default function RawQueryTest() {
  const { address, isConnected, chain } = useAccount();

  // Direct contract calls - bypass all hooks
  const basenameQuery = useReadContract({
    address: HANDLE_REGISTRY as `0x${string}`,
    abi: HandleRegistryABI.abi,
    functionName: "ownerHandle",
    args: [address],
    query: {
      enabled: !!address && !!chain,
      refetchInterval: false,
      staleTime: 0,
      gcTime: 0,
    },
  });

  const profileBalanceQuery = useReadContract({
    address: PROFILE_SBT as `0x${string}`,
    abi: ProfileSBTABI.abi,
    functionName: "balanceOf",
    args: [address],
    query: {
      enabled: !!address && !!chain,
      refetchInterval: false,
      staleTime: 0,
      gcTime: 0,
    },
  });

  const hasProfileQuery = useReadContract({
    address: PROFILE_SBT as `0x${string}`,
    abi: ProfileSBTABI.abi,
    functionName: "hasProfile",
    args: [address],
    query: {
      enabled: !!address && !!chain,
      refetchInterval: false,
      staleTime: 0,
      gcTime: 0,
    },
  });

  const tokenIdQuery = useReadContract({
    address: PROFILE_SBT as `0x${string}`,
    abi: ProfileSBTABI.abi,
    functionName: "tokenOfOwner",
    args: [address],
    query: {
      enabled: !!address && !!chain,
      refetchInterval: false,
      staleTime: 0,
      gcTime: 0,
    },
  });

  const tokenURIQuery = useReadContract({
    address: PROFILE_SBT as `0x${string}`,
    abi: ProfileSBTABI.abi,
    functionName: "tokenURI",
    args: [tokenIdQuery.data as bigint],
    query: {
      enabled: !!tokenIdQuery.data,
      refetchInterval: false,
      staleTime: 0,
      gcTime: 0,
    },
  });

  // The hook the dashboard uses
  const basenameHook = useBasename();

  const forceRefresh = () => {
    basenameQuery.refetch();
    profileBalanceQuery.refetch();
    hasProfileQuery.refetch();
    tokenIdQuery.refetch();
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Raw Query Test</h1>
        <Button onClick={forceRefresh}>Force Refetch</Button>
      </div>

      {/* Connection Status */}
      <Card
        className={
          !isConnected
            ? "border-red-500"
            : chain?.id !== 84532
            ? "border-yellow-500"
            : "border-green-500"
        }
      >
        <CardHeader>
          <CardTitle>Connection Status</CardTitle>
        </CardHeader>
        <CardContent className="font-mono text-sm space-y-2">
          <div>
            Connected:{" "}
            <strong className={isConnected ? "text-green-600" : "text-red-600"}>
              {isConnected ? "YES ✓" : "NO ✗"}
            </strong>
          </div>
          <div>
            Address: <strong>{address || "Not connected"}</strong>
          </div>
          <div>
            Network:{" "}
            <strong>
              {chain?.name || "Unknown"} (ID: {chain?.id || "N/A"})
            </strong>
          </div>
          <div>
            Expected: <strong>Base Sepolia (ID: 84532)</strong>
          </div>
          {chain?.id !== 84532 && (
            <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/20 rounded text-red-600">
              ⚠️ WRONG NETWORK! This is the problem!
            </div>
          )}
        </CardContent>
      </Card>

      {/* Direct Basename Query */}
      <Card>
        <CardHeader>
          <CardTitle>Direct Query: HandleRegistry.ownerHandle()</CardTitle>
        </CardHeader>
        <CardContent className="font-mono text-sm space-y-2">
          <div>
            Status: <strong>{basenameQuery.status}</strong>
          </div>
          <div>
            Data:{" "}
            <strong
              className={basenameQuery.data ? "text-green-600" : "text-red-600"}
            >
              {basenameQuery.data ? `"${basenameQuery.data}"` : "(empty)"}
            </strong>
          </div>
          {basenameQuery.error && (
            <div className="text-red-600">
              Error: {basenameQuery.error.message}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            This should return: "layinton"
          </div>
        </CardContent>
      </Card>

      {/* Direct Profile Queries */}
      <Card>
        <CardHeader>
          <CardTitle>Direct Query: ProfileSBT.balanceOf()</CardTitle>
        </CardHeader>
        <CardContent className="font-mono text-sm space-y-2">
          <div>
            Status: <strong>{profileBalanceQuery.status}</strong>
          </div>
          <div>
            Data:{" "}
            <strong
              className={
                profileBalanceQuery.data?.toString() === "1"
                  ? "text-green-600"
                  : "text-red-600"
              }
            >
              {profileBalanceQuery.data?.toString() || "0"}
            </strong>
          </div>
          {profileBalanceQuery.error && (
            <div className="text-red-600">
              Error: {profileBalanceQuery.error.message}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            This should return: 1
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Direct Query: ProfileSBT.hasProfile()</CardTitle>
        </CardHeader>
        <CardContent className="font-mono text-sm space-y-2">
          <div>
            Status: <strong>{hasProfileQuery.status}</strong>
          </div>
          <div>
            Data:{" "}
            <strong
              className={
                hasProfileQuery.data ? "text-green-600" : "text-red-600"
              }
            >
              {hasProfileQuery.data?.toString() || "false"}
            </strong>
          </div>
          {hasProfileQuery.error && (
            <div className="text-red-600">
              Error: {hasProfileQuery.error.message}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            This should return: true
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Direct Query: ProfileSBT.tokenOfOwner()</CardTitle>
        </CardHeader>
        <CardContent className="font-mono text-sm space-y-2">
          <div>
            Status: <strong>{tokenIdQuery.status}</strong>
          </div>
          <div>
            Data:{" "}
            <strong
              className={tokenIdQuery.data ? "text-green-600" : "text-red-600"}
            >
              {tokenIdQuery.data?.toString() || "(error)"}
            </strong>
          </div>
          {tokenIdQuery.error && (
            <div className="text-red-600">
              Error: {tokenIdQuery.error.message}
            </div>
          )}
          <div className="text-xs text-muted-foreground">
            This should return: 2
          </div>
        </CardContent>
      </Card>

      {tokenIdQuery.data && (
        <Card>
          <CardHeader>
            <CardTitle>
              Direct Query: ProfileSBT.tokenURI({tokenIdQuery.data.toString()})
            </CardTitle>
          </CardHeader>
          <CardContent className="font-mono text-sm space-y-2">
            <div>
              Status: <strong>{tokenURIQuery.status}</strong>
            </div>
            <div className="break-all">
              Data:{" "}
              <strong
                className={
                  tokenURIQuery.data ? "text-green-600" : "text-red-600"
                }
              >
                {tokenURIQuery.data ? `"${tokenURIQuery.data}"` : "(empty)"}
              </strong>
            </div>
            {tokenURIQuery.error && (
              <div className="text-red-600">
                Error: {tokenURIQuery.error.message}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Hook Result */}
      <Card>
        <CardHeader>
          <CardTitle>useBasename() Hook (What Dashboard Uses)</CardTitle>
        </CardHeader>
        <CardContent className="font-mono text-sm space-y-2">
          <div>
            hasBasename:{" "}
            <strong
              className={
                basenameHook.hasBasename ? "text-green-600" : "text-red-600"
              }
            >
              {basenameHook.hasBasename ? "true ✓" : "false ✗"}
            </strong>
          </div>
          <div>
            hasProfile:{" "}
            <strong
              className={
                basenameHook.hasProfile ? "text-green-600" : "text-red-600"
              }
            >
              {basenameHook.hasProfile ? "true ✓" : "false ✗"}
            </strong>
          </div>
          <div>
            handle: <strong>{basenameHook.handle || "(empty)"}</strong>
          </div>
          <div>
            isLoading:{" "}
            <strong>{basenameHook.isLoading ? "true" : "false"}</strong>
          </div>
        </CardContent>
      </Card>

      {/* Diagnosis */}
      <Card className="border-blue-500">
        <CardHeader>
          <CardTitle>🔍 Diagnosis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {!isConnected && (
            <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded text-red-800 dark:text-red-200">
              ❌ Wallet not connected
            </div>
          )}
          {isConnected && chain?.id !== 84532 && (
            <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded text-red-800 dark:text-red-200">
              ❌ <strong>WRONG NETWORK!</strong> You're on {chain?.name} (ID:{" "}
              {chain?.id}). Switch to Base Sepolia (ID: 84532) in your wallet!
            </div>
          )}
          {isConnected && chain?.id === 84532 && (
            <>
              {basenameQuery.error && (
                <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded text-red-800 dark:text-red-200 text-sm">
                  ❌ Basename query failed: {basenameQuery.error.message}
                </div>
              )}
              {profileBalanceQuery.error && (
                <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded text-red-800 dark:text-red-200 text-sm">
                  ❌ Profile query failed: {profileBalanceQuery.error.message}
                </div>
              )}
              {!basenameQuery.error && !profileBalanceQuery.error && (
                <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded text-green-800 dark:text-green-200">
                  ✅ All queries successful! If dashboard still shows wrong
                  data, the issue is in useBasename hook logic.
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
