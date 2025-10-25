"use client";

import { Profile } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Twitter,
  Github,
  Globe,
  Copy,
  ExternalLink,
  Edit,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useAccount } from "wagmi";
import { TipDialog } from "@/components/tip/TipDialog";

interface ProfileHeaderProps {
  profile: Profile;
  reputation?: {
    score: number;
    tier: string;
    tips_received: number;
    badges_count: number;
  };
}

export function ProfileHeader({ profile, reputation }: ProfileHeaderProps) {
  const { address: connectedAddress } = useAccount();
  const isOwner =
    connectedAddress?.toLowerCase() === profile.address.toLowerCase();

  const copyAddress = () => {
    navigator.clipboard.writeText(profile.address);
    toast.success("Address copied to clipboard");
  };

  const getTierColor = (tier: string) => {
    switch (tier?.toLowerCase()) {
      case "diamond":
        return "bg-cyan-500";
      case "gold":
        return "bg-yellow-500";
      case "silver":
        return "bg-gray-400";
      default:
        return "bg-orange-600";
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-6">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="space-y-2 flex-1">
              {/* Basename */}
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-3xl font-bold">
                  {profile.handle}.base.eth
                </h1>
                {reputation && (
                  <Badge className={getTierColor(reputation.tier)}>
                    {reputation.tier}
                  </Badge>
                )}
              </div>

              {/* Address */}
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <code className="px-2 py-1 bg-muted rounded">
                  {profile.address.slice(0, 6)}...{profile.address.slice(-4)}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyAddress}
                  className="h-6 w-6 p-0"
                >
                  <Copy className="h-3 w-3" />
                </Button>
                <a
                  href={`https://sepolia.basescan.org/address/${profile.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </a>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              {isOwner ? (
                <Link href={`/profile/${profile.handle}/edit`}>
                  <Button>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </Link>
              ) : (
                <TipDialog
                  recipientAddress={profile.address as `0x${string}`}
                  recipientHandle={profile.handle}
                />
              )}
            </div>
          </div>

          {/* Bio */}
          {profile.bio && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                About
              </h3>
              <p className="text-base">{profile.bio}</p>
            </div>
          )}

          {/* Social Links */}
          {profile.social_links && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground">
                Social Links
              </h3>
              <div className="flex gap-3 flex-wrap">
                {profile.social_links.twitter && (
                  <a
                    href={`https://twitter.com/${profile.social_links.twitter}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <Twitter className="h-4 w-4" />@
                    {profile.social_links.twitter}
                  </a>
                )}
                {profile.social_links.github && (
                  <a
                    href={`https://github.com/${profile.social_links.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <Github className="h-4 w-4" />@{profile.social_links.github}
                  </a>
                )}
                {profile.social_links.website && (
                  <a
                    href={profile.social_links.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm hover:underline"
                  >
                    <Globe className="h-4 w-4" />
                    Website
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Reputation Stats */}
          {reputation && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Reputation</p>
                <p className="text-2xl font-bold">{reputation.score}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Tier</p>
                <p className="text-2xl font-bold">{reputation.tier}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Tips Received</p>
                <p className="text-2xl font-bold">{reputation.tips_received}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Badges</p>
                <p className="text-2xl font-bold">{reputation.badges_count}</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
