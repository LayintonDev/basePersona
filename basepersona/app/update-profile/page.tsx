"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function UpdateProfilePage() {
  const { address } = useAccount();
  const [isUploading, setIsUploading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [metadata, setMetadata] = useState({
    bio: "",
    avatar: "",
    twitter: "",
    github: "",
    website: "",
  });

  const uploadToIPFS = async () => {
    const pinataApiKey = process.env.NEXT_PUBLIC_PINATA_API_KEY;
    const pinataSecretApiKey = process.env.NEXT_PUBLIC_PINATA_SECRET_API_KEY;

    if (!pinataApiKey || !pinataSecretApiKey) {
      throw new Error("Pinata API keys not configured");
    }

    const data = JSON.stringify({
      pinataContent: {
        ...metadata,
        address,
        version: "1.0",
      },
      pinataMetadata: {
        name: `basepersona-${address}`,
      },
    });

    const response = await fetch(
      "https://api.pinata.cloud/pinning/pinJSONToIPFS",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          pinata_api_key: pinataApiKey,
          pinata_secret_api_key: pinataSecretApiKey,
        },
        body: data,
      }
    );

    if (!response.ok) {
      throw new Error("Failed to upload to IPFS");
    }

    const result = await response.json();
    return result.IpfsHash;
  };

  const handleUpdate = async () => {
    if (!address) {
      toast.error("Please connect your wallet");
      return;
    }

    try {
      // Step 1: Upload to IPFS
      setIsUploading(true);
      toast.info("Uploading profile to IPFS...");
      const cid = await uploadToIPFS();
      toast.success(`Uploaded to IPFS: ${cid}`);
      setIsUploading(false);

      // Step 2: Update on-chain
      setIsUpdating(true);
      toast.info("Please sign the transaction to update your profile...");

      // Import wagmi dynamically since we're in client component
      const { writeContract, waitForTransactionReceipt } = await import(
        "wagmi/actions"
      );
      const { config } = await import("@/lib/wagmi");
      const ProfileSBTABI = await import("@/lib/contracts/abi/ProfileSBT.json");

      // Get tokenId (assuming it's 1 for the first/only token you own)
      const tokenId = BigInt(1);

      const hash = await writeContract(config, {
        address: "0xb12218b2DFBa753Ed73C0d017a59806301dD774a" as `0x${string}`,
        abi: ProfileSBTABI.abi,
        functionName: "updateMetadata",
        args: [tokenId, cid],
      });

      toast.info("Transaction submitted! Waiting for confirmation...");
      console.log("Transaction hash:", hash);

      const receipt = await waitForTransactionReceipt(config, { hash });
      console.log("Transaction confirmed:", receipt);

      setIsUpdating(false);
      toast.success("Profile updated successfully!");

      // Redirect to profile after 2 seconds
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
    } catch (err) {
      console.error("Update error:", err);
      setIsUploading(false);
      setIsUpdating(false);
      const errorMessage =
        err instanceof Error ? err.message : "Failed to update profile";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Update Your Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Your profile exists but has no metadata. Fill out the form below
              to add your information.
            </p>
            <div className="text-xs font-mono space-y-1 bg-muted p-3 rounded mb-4">
              <div>
                <span className="text-muted-foreground">Address:</span>{" "}
                {address}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 space-y-4">
            <div>
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                placeholder="Tell us about yourself..."
                value={metadata.bio}
                onChange={(e) =>
                  setMetadata({ ...metadata, bio: e.target.value })
                }
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="avatar">Avatar URL</Label>
              <Input
                id="avatar"
                type="url"
                placeholder="https://example.com/avatar.jpg"
                value={metadata.avatar}
                onChange={(e) =>
                  setMetadata({ ...metadata, avatar: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="twitter">Twitter Handle</Label>
              <Input
                id="twitter"
                placeholder="@username"
                value={metadata.twitter}
                onChange={(e) =>
                  setMetadata({ ...metadata, twitter: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="github">GitHub Username</Label>
              <Input
                id="github"
                placeholder="username"
                value={metadata.github}
                onChange={(e) =>
                  setMetadata({ ...metadata, github: e.target.value })
                }
              />
            </div>

            <div>
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
                value={metadata.website}
                onChange={(e) =>
                  setMetadata({ ...metadata, website: e.target.value })
                }
              />
            </div>

            <Button
              className="w-full"
              onClick={handleUpdate}
              disabled={isUploading || isUpdating}
            >
              {isUploading || isUpdating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isUploading
                    ? "Uploading to IPFS..."
                    : "Updating on-chain..."}
                </>
              ) : (
                "Update Profile"
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              This will require a transaction (you'll need some ETH for gas)
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
