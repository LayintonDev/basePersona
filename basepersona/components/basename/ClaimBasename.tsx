"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { useGaslessClaimHandle } from "@/lib/hooks/useGaslessClaimHandle";
import {
  useBasename,
  useCheckHandleAvailability,
} from "@/lib/hooks/useBasename";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, XCircle, Loader2, AlertCircle, Zap } from "lucide-react";
import { toast } from "sonner";

export function ClaimBasename() {
  const { address, isConnected } = useAccount();
  const { hasBasename, handle: existingHandle } = useBasename();
  const [inputHandle, setInputHandle] = useState("");
  const [checkingHandle, setCheckingHandle] = useState("");

  const { isAvailable, isTaken } = useCheckHandleAvailability(checkingHandle);
  const {
    claimHandle,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    method,
    txHash,
    relayerResponse,
  } = useGaslessClaimHandle();

  const handleInputChange = (value: string) => {
    // Only allow lowercase letters, numbers, and hyphens
    const sanitized = value.toLowerCase().replace(/[^a-z0-9-]/g, "");
    setInputHandle(sanitized);
  };

  const handleCheckAvailability = () => {
    if (inputHandle.length < 3) {
      toast.error("Handle must be at least 3 characters");
      return;
    }
    if (inputHandle.length > 20) {
      toast.error("Handle must be less than 20 characters");
      return;
    }
    setCheckingHandle(inputHandle);
  };

  const handleClaim = async () => {
    if (!isAvailable) {
      toast.error("This handle is not available");
      return;
    }

    try {
      // Use gasless claim (automatically routes to Paymaster or Relayer)
      await claimHandle(inputHandle, "");

      // Show appropriate toast based on method
      if (method === "paymaster") {
        toast.info("Transaction submitted via Paymaster (gasless)...");
      } else if (method === "relayer") {
        toast.success("Claim submitted via Relayer (gasless)!");
      } else {
        toast.info("Transaction submitted...");
      }
    } catch (err) {
      toast.error("Failed to claim handle");
      console.error(err);
    }
  };

  // Show confirmation after successful claim
  if (isConfirmed) {
    const explorerUrl = txHash
      ? `https://sepolia.basescan.org/tx/${txHash}`
      : relayerResponse?.explorer;

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <CardTitle>Basename Claimed!</CardTitle>
          </div>
          <CardDescription>
            Your Basename has been successfully registered{" "}
            {method === "paymaster" ? "via Paymaster" : "via Relayer"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <p className="text-center font-mono text-lg">
                {inputHandle}.base.eth
              </p>
            </div>

            {explorerUrl && (
              <a
                href={explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                View transaction on Basescan →
              </a>
            )}

            <Button className="w-full" onClick={() => window.location.reload()}>
              Continue to Profile Creation
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show existing basename
  if (hasBasename) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>You already have a Basename</CardTitle>
          <CardDescription>
            Your current Basename is shown below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <p className="text-center font-mono text-lg">
              {existingHandle}.base.eth
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Connect Your Wallet</CardTitle>
          <CardDescription>
            Connect your wallet to claim your Basename
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please connect your wallet using the button in the header.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Claim Your Basename</CardTitle>
            <CardDescription>
              Register your unique .base.eth name - completely gasless!
            </CardDescription>
          </div>
          {method !== "unknown" && (
            <div className="flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
              <Zap className="h-3 w-3" />
              {method === "paymaster" ? "Paymaster" : "Relayer"}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Input */}
          <div className="space-y-2">
            <Label htmlFor="handle">Choose Your Handle</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="handle"
                  placeholder="yourname"
                  value={inputHandle}
                  onChange={(e) => handleInputChange(e.target.value)}
                  className="pr-24"
                  disabled={isPending || isConfirming}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  .base.eth
                </span>
              </div>
              <Button
                variant="outline"
                onClick={handleCheckAvailability}
                disabled={inputHandle.length < 3 || isPending || isConfirming}
              >
                Check
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              3-20 characters, lowercase letters, numbers, and hyphens only
            </p>
          </div>

          {/* Availability Status */}
          {checkingHandle && checkingHandle === inputHandle && (
            <Alert
              className={isAvailable ? "border-green-600" : "border-red-600"}
            >
              {isAvailable ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-600">
                    <strong>{checkingHandle}.base.eth</strong> is available!
                  </AlertDescription>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-red-600">
                    <strong>{checkingHandle}.base.eth</strong> is already taken
                  </AlertDescription>
                </>
              )}
            </Alert>
          )}

          {/* Error */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error.message || "Failed to claim handle"}
              </AlertDescription>
            </Alert>
          )}

          {/* Claim Button */}
          <Button
            className="w-full"
            onClick={handleClaim}
            disabled={!isAvailable || isPending || isConfirming || !inputHandle}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isConfirming && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isConfirming
              ? "Confirming..."
              : isPending
              ? "Claiming..."
              : "Claim Basename (Free)"}
          </Button>

          {/* Info */}
          <div className="pt-4 border-t">
            <h4 className="font-medium mb-2">Why Basename?</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>✓ Your unique identity on Base</li>
              <li>✓ Completely gasless registration</li>
              <li>✓ Works across all Base apps</li>
              <li>✓ Permanent and non-transferable</li>
            </ul>

            {method !== "unknown" && (
              <div className="mt-3 pt-3 border-t">
                <p className="text-xs text-muted-foreground">
                  <Zap className="inline h-3 w-3 mr-1" />
                  Using{" "}
                  {method === "paymaster"
                    ? "Coinbase Paymaster"
                    : "Relayer Service"}{" "}
                  for gasless transactions
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
