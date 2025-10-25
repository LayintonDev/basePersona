"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { useGaslessMintProfile } from "@/lib/hooks/useGaslessMintProfile";
import { useBasename } from "@/lib/hooks/useBasename";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, Loader2, AlertCircle, User, Zap } from "lucide-react";
import { toast } from "sonner";

interface ProfileMetadata {
  bio?: string;
  avatar?: string;
  twitter?: string;
  github?: string;
  website?: string;
}

function SuccessCard({
  handle,
  hasShownSuccess,
  setHasShownSuccess,
  method,
}: {
  handle: string | null;
  hasShownSuccess: boolean;
  setHasShownSuccess: (value: boolean) => void;
  method?: "paymaster" | "relayer" | "unknown";
}) {
  useEffect(() => {
    console.log("SuccessCard mounted! hasShownSuccess:", hasShownSuccess);

    if (!hasShownSuccess && handle) {
      console.log("🎉 Showing success toast and setting up navigation!");
      toast.success("🎉 Profile created successfully!", { duration: 5000 });
      setHasShownSuccess(true);

      const timer = setTimeout(() => {
        console.log("Navigating to:", `/profile/${handle}`);
        window.location.href = `/profile/${handle}`;
      }, 2500);

      return () => {
        console.log("SuccessCard cleanup");
        clearTimeout(timer);
      };
    }
  }, [handle, hasShownSuccess, setHasShownSuccess]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <CheckCircle className="h-6 w-6 text-green-600" />
          <CardTitle>Profile Created!</CardTitle>
        </div>
        <CardDescription>
          Your BasePersona profile has been successfully created
          {method &&
            method !== "unknown" &&
            ` via ${method === "paymaster" ? "Paymaster" : "Relayer"}`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Alert>
            <User className="h-4 w-4" />
            <AlertDescription>
              Your profile is now live at{" "}
              <strong className="font-mono">{handle}.base.eth</strong>
            </AlertDescription>
          </Alert>
          <Button
            className="w-full"
            onClick={() => (window.location.href = `/profile/${handle}`)}
          >
            View My Profile
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Redirecting in a moment...
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function ProfileCreation() {
  const { address, connector } = useAccount();
  const { handle, hasBasename, hasProfile } = useBasename();
  const {
    mintProfile,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    method,
    txHash,
    relayerResponse,
  } = useGaslessMintProfile();

  const [metadata, setMetadata] = useState<ProfileMetadata>({
    bio: "",
    twitter: "",
    github: "",
    website: "",
  });

  const [hasShownSuccess, setHasShownSuccess] = useState(false);

  // Log state changes for debugging
  useEffect(() => {
    console.log("ProfileCreation state changed:", {
      isPending,
      isConfirming,
      isConfirmed,
      error: error?.message,
      timestamp: new Date().toISOString(),
    });
  }, [isPending, isConfirming, isConfirmed, error]);

  // Show toast on transaction states
  useEffect(() => {
    if (isPending) {
      const message =
        method === "paymaster"
          ? "Please confirm the transaction (gasless via Paymaster)..."
          : method === "relayer"
          ? "Please sign the message (gasless via Relayer)..."
          : "Please confirm in your wallet...";
      toast.info(message);
    }
  }, [isPending, method]);

  useEffect(() => {
    if (isConfirming) {
      const message =
        method === "paymaster"
          ? "Transaction submitted via Paymaster! Waiting for confirmation..."
          : "Profile being minted via Relayer! Waiting for confirmation...";
      toast.info(message);
    }
  }, [isConfirming, method]);

  useEffect(() => {
    if (error) {
      toast.error(`Transaction failed: ${error.message}`);
    }
  }, [error]);

  const handleMint = async () => {
    if (!address) {
      toast.error("Please connect your wallet");
      return;
    }

    if (!handle) {
      toast.error("Basename not found");
      return;
    }

    try {
      // Create metadata object matching our API schema
      const profileMetadata = {
        name: `${handle}.base.eth`,
        description: metadata.bio || "BasePersona Profile",
        bio: metadata.bio || "",
        social_links: {
          twitter: metadata.twitter || undefined,
          github: metadata.github || undefined,
          website: metadata.website || undefined,
        },
      };

      // Encode as base64 data URI (MVP - production would use IPFS)
      const metadataJSON = JSON.stringify(profileMetadata);
      const metadataBase64 = Buffer.from(metadataJSON).toString("base64");
      const metadataCID = `data:application/json;base64,${metadataBase64}`;

      console.log("Minting profile with:", {
        address,
        metadataCID,
        metadata: profileMetadata,
        method,
      });

      // Use gasless minting (automatically routes to Paymaster or Relayer)
      await mintProfile(address, metadataCID);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to mint profile";
      toast.error(errorMessage);
      console.error("Mint profile error:", err);
    }
  };

  // Success state
  if (isConfirmed) {
    console.log("SUCCESS STATE RENDERING - isConfirmed is TRUE!");
    return (
      <SuccessCard
        handle={handle || null}
        hasShownSuccess={hasShownSuccess}
        setHasShownSuccess={setHasShownSuccess}
        method={method}
      />
    );
  }

  // Must have Basename first
  if (!hasBasename) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Claim Your Basename First</CardTitle>
          <CardDescription>
            You need to claim a Basename before creating your profile
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Please claim your Basename in the step above first.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Already has profile
  if (hasProfile) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>You Already Have a Profile</CardTitle>
          <CardDescription>
            Your BasePersona profile is already set up
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            onClick={() => (window.location.href = `/profile/${handle}`)}
          >
            View My Profile
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Create Your Profile</CardTitle>
            <CardDescription>
              Mint your ProfileSBT and set up your BasePersona identity -
              completely gasless!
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
          {/* Basename Display */}
          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
            <Label className="text-xs text-muted-foreground">
              Your Basename
            </Label>
            <p className="font-mono text-lg">{handle}.base.eth</p>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio (Optional)</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              value={metadata.bio}
              onChange={(e) =>
                setMetadata({ ...metadata, bio: e.target.value })
              }
              rows={4}
              disabled={isPending || isConfirming}
            />
            <p className="text-xs text-muted-foreground">Max 280 characters</p>
          </div>

          {/* Social Links */}
          <div className="space-y-2">
            <Label htmlFor="twitter">Twitter Handle (Optional)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                @
              </span>
              <Input
                id="twitter"
                placeholder="username"
                value={metadata.twitter}
                onChange={(e) =>
                  setMetadata({ ...metadata, twitter: e.target.value })
                }
                className="pl-7"
                disabled={isPending || isConfirming}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="github">GitHub Handle (Optional)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                @
              </span>
              <Input
                id="github"
                placeholder="username"
                value={metadata.github}
                onChange={(e) =>
                  setMetadata({ ...metadata, github: e.target.value })
                }
                className="pl-7"
                disabled={isPending || isConfirming}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Website (Optional)</Label>
            <Input
              id="website"
              type="url"
              placeholder="https://yourwebsite.com"
              value={metadata.website}
              onChange={(e) =>
                setMetadata({ ...metadata, website: e.target.value })
              }
              disabled={isPending || isConfirming}
            />
          </div>

          {/* Error */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {error.message || "Failed to create profile"}
              </AlertDescription>
            </Alert>
          )}

          {/* Mint Button */}
          <Button
            className="w-full"
            onClick={handleMint}
            disabled={isPending || isConfirming}
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isConfirming && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isConfirming
              ? "Confirming..."
              : isPending
              ? "Creating..."
              : "Create Profile (0.001 ETH)"}
          </Button>

          {/* Info */}
          <div className="pt-4 border-t">
            <h4 className="font-medium mb-2">What is ProfileSBT?</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>✓ Soulbound Token (non-transferable)</li>
              <li>✓ Your onchain identity</li>
              <li>✓ Linked to your Basename</li>
              <li>✓ Can be updated anytime</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
