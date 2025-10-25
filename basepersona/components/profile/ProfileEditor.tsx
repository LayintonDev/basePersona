"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Profile } from "@/lib/api/types";
import { useUpdateMetadata } from "@/lib/contracts/profileSBT";
import { useGetTokenIdForAddress } from "@/lib/contracts/profileSBT";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface ProfileEditorProps {
  profile: Profile;
}

export function ProfileEditor({ profile }: ProfileEditorProps) {
  const router = useRouter();
  const { address } = useAccount();
  const { data: tokenId } = useGetTokenIdForAddress(address);

  const [bio, setBio] = useState(profile.bio || "");
  const [twitter, setTwitter] = useState(profile.social_links?.twitter || "");
  const [github, setGithub] = useState(profile.social_links?.github || "");
  const [website, setWebsite] = useState(profile.social_links?.website || "");
  const [hasChanges, setHasChanges] = useState(false);

  const { updateMetadata, isPending, isConfirming, isConfirmed, error } =
    useUpdateMetadata();

  // Track changes
  const handleBioChange = (value: string) => {
    setBio(value);
    setHasChanges(true);
  };

  const handleTwitterChange = (value: string) => {
    // Remove @ if user includes it
    const cleaned = value.replace(/^@/, "");
    setTwitter(cleaned);
    setHasChanges(true);
  };

  const handleGithubChange = (value: string) => {
    // Remove @ if user includes it
    const cleaned = value.replace(/^@/, "");
    setGithub(cleaned);
    setHasChanges(true);
  };

  const handleWebsiteChange = (value: string) => {
    setWebsite(value);
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!tokenId) {
      toast.error("Token ID not found");
      return;
    }

    // Convert tokenId to BigInt (tokenId is returned as bigint from contract)
    const tokenIdBigInt = tokenId as bigint;

    // Create metadata object
    const metadata = {
      name: `${profile.handle}.base.eth`,
      description: bio || "BasePersona Profile",
      bio: bio,
      social_links: {
        twitter: twitter || undefined,
        github: github || undefined,
        website: website || undefined,
      },
    };

    // Encode as base64 data URI (MVP - production would use IPFS)
    const metadataJSON = JSON.stringify(metadata);
    const metadataBase64 = Buffer.from(metadataJSON).toString("base64");
    const metadataCID = `data:application/json;base64,${metadataBase64}`;

    try {
      updateMetadata(tokenIdBigInt, metadataCID);
      toast.info("Updating profile...");
    } catch (err) {
      toast.error("Failed to update profile");
      console.error(err);
    }
  };

  const handleCancel = () => {
    router.push(`/profile/${profile.handle}`);
  };

  // Show success and redirect
  if (isConfirmed) {
    setTimeout(() => {
      toast.success("Profile updated successfully!");
      router.push(`/profile/${profile.handle}`);
    }, 1000);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Profile</CardTitle>
        <CardDescription>
          Update your profile information. Changes are stored on-chain.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              value={bio}
              onChange={(e) => handleBioChange(e.target.value)}
              maxLength={280}
              rows={4}
              disabled={isPending || isConfirming}
            />
            <p className="text-xs text-muted-foreground text-right">
              {bio.length}/280 characters
            </p>
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Social Links</h3>

            {/* Twitter */}
            <div className="space-y-2">
              <Label htmlFor="twitter">Twitter</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">@</span>
                <Input
                  id="twitter"
                  placeholder="username"
                  value={twitter}
                  onChange={(e) => handleTwitterChange(e.target.value)}
                  disabled={isPending || isConfirming}
                />
              </div>
            </div>

            {/* GitHub */}
            <div className="space-y-2">
              <Label htmlFor="github">GitHub</Label>
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">@</span>
                <Input
                  id="github"
                  placeholder="username"
                  value={github}
                  onChange={(e) => handleGithubChange(e.target.value)}
                  disabled={isPending || isConfirming}
                />
              </div>
            </div>

            {/* Website */}
            <div className="space-y-2">
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://yourwebsite.com"
                value={website}
                onChange={(e) => handleWebsiteChange(e.target.value)}
                disabled={isPending || isConfirming}
              />
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="text-sm text-red-600 bg-red-50 dark:bg-red-950/20 p-3 rounded">
              Error: {error.message}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleSave}
              disabled={!hasChanges || isPending || isConfirming}
              className="flex-1"
            >
              {isPending || isConfirming ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isPending ? "Waiting for signature..." : "Confirming..."}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isPending || isConfirming}
            >
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
          </div>

          {/* Info */}
          {(isPending || isConfirming) && (
            <p className="text-sm text-muted-foreground text-center">
              {isPending
                ? "Please confirm the transaction in your wallet..."
                : "Transaction is being confirmed on-chain..."}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
