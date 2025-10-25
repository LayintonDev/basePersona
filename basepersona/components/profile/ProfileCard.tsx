"use client";

import { Profile } from "@/lib/api/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Twitter, Github, Globe, ExternalLink } from "lucide-react";
import Link from "next/link";

interface ProfileCardProps {
  profile: Profile;
  compact?: boolean;
}

export function ProfileCard({ profile, compact = false }: ProfileCardProps) {
  const { handle, bio, social_links } = profile;

  return (
    <Link href={`/profile/${handle}`}>
      <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
        <CardHeader className={compact ? "pb-3" : ""}>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg truncate">
                {handle}.base.eth
              </CardTitle>
              <CardDescription className="text-xs">
                {profile.address.slice(0, 6)}...{profile.address.slice(-4)}
              </CardDescription>
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Bio */}
          {bio && (
            <p
              className={`text-sm text-muted-foreground ${
                compact ? "line-clamp-2" : "line-clamp-3"
              }`}
            >
              {bio}
            </p>
          )}

          {/* Social Links */}
          {social_links && (
            <div className="flex gap-2 flex-wrap">
              {social_links.twitter && (
                <Badge variant="secondary" className="text-xs">
                  <Twitter className="h-3 w-3 mr-1" />
                  {social_links.twitter}
                </Badge>
              )}
              {social_links.github && (
                <Badge variant="secondary" className="text-xs">
                  <Github className="h-3 w-3 mr-1" />
                  {social_links.github}
                </Badge>
              )}
              {social_links.website && (
                <Badge variant="secondary" className="text-xs">
                  <Globe className="h-3 w-3 mr-1" />
                  Website
                </Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
