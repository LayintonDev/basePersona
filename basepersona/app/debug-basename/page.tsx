"use client";

import { useAccount } from "wagmi";
import { useBasename } from "@/lib/hooks/useBasename";
import { useGetHandleForAddress } from "@/lib/contracts/handleRegistry";
import { useHasProfile } from "@/lib/contracts/profileSBT";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export default function DebugBasename() {
  const { address, isConnected, chain } = useAccount();
  const basename = useBasename();
  const handleQuery = useGetHandleForAddress(address);
  const profileQuery = useHasProfile(address);

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="container mx-auto p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Basename Debug Inspector</h1>
        <Button onClick={handleRefresh} variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4">
        {/* Wallet Info */}
        <Card>
          <CardHeader>
            <CardTitle>Wallet Info</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 font-mono text-sm">
              <div>
                <span className="text-muted-foreground">Connected:</span>{" "}
                <span
                  className={isConnected ? "text-green-600" : "text-red-600"}
                >
                  {isConnected ? "✓ Yes" : "✗ No"}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Address:</span>{" "}
                {address || "Not connected"}
              </div>
              <div>
                <span className="text-muted-foreground">Network:</span>{" "}
                {chain?.name || "Unknown"} (ID: {chain?.id || "N/A"})
              </div>
              <div>
                <span className="text-muted-foreground">Expected:</span> Base
                Sepolia (ID: 84532)
              </div>
              {chain?.id !== 84532 && (
                <div className="mt-2 p-2 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 rounded">
                  ⚠️ Wrong network! Switch to Base Sepolia
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* useBasename Hook Result */}
        <Card>
          <CardHeader>
            <CardTitle>useBasename() Result</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="font-mono text-sm">
                <div className="mb-2">
                  <span className="text-muted-foreground">hasBasename:</span>{" "}
                  <span
                    className={
                      basename.hasBasename ? "text-green-600" : "text-red-600"
                    }
                  >
                    {basename.hasBasename ? "✓ true" : "✗ false"}
                  </span>
                </div>
                <div className="mb-2">
                  <span className="text-muted-foreground">hasProfile:</span>{" "}
                  <span
                    className={
                      basename.hasProfile ? "text-green-600" : "text-red-600"
                    }
                  >
                    {basename.hasProfile ? "✓ true" : "✗ false"}
                  </span>
                </div>
                <div className="mb-2">
                  <span className="text-muted-foreground">handle:</span>{" "}
                  {basename.handle || "(empty)"}
                </div>
                <div className="mb-2">
                  <span className="text-muted-foreground">isLoading:</span>{" "}
                  {basename.isLoading ? "Yes" : "No"}
                </div>
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                  Full Object
                </summary>
                <pre className="mt-2 p-4 bg-muted rounded text-xs overflow-auto">
                  {JSON.stringify(basename, null, 2)}
                </pre>
              </details>
            </div>
          </CardContent>
        </Card>

        {/* Direct Contract: ownerHandle */}
        <Card>
          <CardHeader>
            <CardTitle>Direct Contract Query: ownerHandle()</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="font-mono text-sm">
                <div className="mb-2">
                  <span className="text-muted-foreground">Status:</span>{" "}
                  {handleQuery.isLoading
                    ? "Loading..."
                    : handleQuery.isError
                    ? "Error"
                    : "Success"}
                </div>
                <div className="mb-2">
                  <span className="text-muted-foreground">Data:</span>{" "}
                  {handleQuery.data ? (
                    <span className="text-green-600">"{handleQuery.data}"</span>
                  ) : (
                    <span className="text-red-600">(empty or undefined)</span>
                  )}
                </div>
                {handleQuery.error && (
                  <div className="mb-2 text-red-600">
                    <span className="text-muted-foreground">Error:</span>{" "}
                    {handleQuery.error.message}
                  </div>
                )}
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                  Full Query Object
                </summary>
                <pre className="mt-2 p-4 bg-muted rounded text-xs overflow-auto">
                  {JSON.stringify(
                    {
                      data: handleQuery.data,
                      isLoading: handleQuery.isLoading,
                      isError: handleQuery.isError,
                      error: handleQuery.error?.message,
                      status: handleQuery.status,
                    },
                    null,
                    2
                  )}
                </pre>
              </details>
            </div>
          </CardContent>
        </Card>

        {/* Direct Contract: hasProfile */}
        <Card>
          <CardHeader>
            <CardTitle>Direct Contract Query: hasProfile()</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="font-mono text-sm">
                <div className="mb-2">
                  <span className="text-muted-foreground">Status:</span>{" "}
                  {profileQuery.isLoading
                    ? "Loading..."
                    : profileQuery.isError
                    ? "Error"
                    : "Success"}
                </div>
                <div className="mb-2">
                  <span className="text-muted-foreground">Data:</span>{" "}
                  {profileQuery.data === true ? (
                    <span className="text-green-600">true ✓</span>
                  ) : profileQuery.data === false ? (
                    <span className="text-red-600">false ✗</span>
                  ) : (
                    <span className="text-gray-600">(undefined)</span>
                  )}
                </div>
                {profileQuery.error && (
                  <div className="mb-2 text-red-600">
                    <span className="text-muted-foreground">Error:</span>{" "}
                    {profileQuery.error.message}
                  </div>
                )}
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                  Full Query Object
                </summary>
                <pre className="mt-2 p-4 bg-muted rounded text-xs overflow-auto">
                  {JSON.stringify(
                    {
                      data: profileQuery.data,
                      isLoading: profileQuery.isLoading,
                      isError: profileQuery.isError,
                      error: profileQuery.error?.message,
                      status: profileQuery.status,
                    },
                    null,
                    2
                  )}
                </pre>
              </details>
            </div>
          </CardContent>
        </Card>

        {/* Contract Addresses */}
        <Card>
          <CardHeader>
            <CardTitle>Contract Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="font-mono text-xs space-y-2">
              <div>
                <span className="text-muted-foreground">HandleRegistry:</span>{" "}
                {process.env.NEXT_PUBLIC_HANDLE_REGISTRY_ADDRESS || "Not set"}
              </div>
              <div>
                <span className="text-muted-foreground">ProfileSBT:</span>{" "}
                {process.env.NEXT_PUBLIC_PROFILE_SBT_ADDRESS || "Not set"}
              </div>
              <div className="mt-4 p-2 bg-muted rounded text-xs">
                <div className="font-semibold mb-1">Quick Basescan Links:</div>
                <div>
                  <a
                    href="https://sepolia.basescan.org/address/0xDb3b8D5Baf915cd5596a06B0c0A379F65817B641#readContract"
                    target="_blank"
                    className="text-blue-600 hover:underline"
                  >
                    HandleRegistry →
                  </a>
                </div>
                <div>
                  <a
                    href="https://sepolia.basescan.org/address/0xb12218b2DFBa753Ed73C0d017a59806301dD774a#readContract"
                    target="_blank"
                    className="text-blue-600 hover:underline"
                  >
                    ProfileSBT →
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Diagnosis */}
        <Card>
          <CardHeader>
            <CardTitle>Diagnosis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {!isConnected && (
                <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 rounded">
                  ❌ Wallet not connected. Connect your wallet first.
                </div>
              )}

              {isConnected && chain?.id !== 84532 && (
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 rounded">
                  ⚠️ Wrong network. Switch to Base Sepolia (Chain ID: 84532)
                </div>
              )}

              {isConnected && chain?.id === 84532 && (
                <>
                  {handleQuery.data && handleQuery.data !== "" ? (
                    <div className="p-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 rounded">
                      ✅ Basename detected: {handleQuery.data}
                    </div>
                  ) : (
                    <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 rounded">
                      ❌ No Basename found on-chain. Check Basescan to verify.
                    </div>
                  )}

                  {profileQuery.data === true ? (
                    <div className="p-3 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 rounded">
                      ✅ Profile detected: hasProfile returns true
                    </div>
                  ) : (
                    <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 rounded">
                      ❌ No Profile found on-chain. Check Basescan to verify.
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
