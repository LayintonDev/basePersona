"use client";

import { use } from "react";
import { useProfileWithFallback } from "@/lib/hooks/useProfileWithFallback";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Trophy, Zap } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ProfilePageProps {
  params: Promise<{ handle: string }>;
}

export default function ProfilePage({ params }: ProfilePageProps) {
  const { handle } = use(params);
  const { data: profile, isLoading, error } = useProfileWithFallback(handle);

  // Show loading skeleton while data is being fetched
  if (isLoading || (!profile && !error)) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="space-y-6">
          <Skeleton className="h-64 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Only show error if we actually have an error OR if loading finished but no profile
  if (error || (!isLoading && !profile)) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Profile Not Found</AlertTitle>
          <AlertDescription>
            The profile &ldquo;{handle}&rdquo; does not exist or could not be
            loaded.
            {error && <div className="mt-2 text-xs">{error.message}</div>}
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="space-y-6">
        {/* Profile Header */}
        <ProfileHeader
          profile={profile}
          reputation={{
            score: 100,
            tier: "Bronze",
            tips_received: 0,
            badges_count: 0,
          }}
        />

        {/* Activity & Achievements Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <div className="flex-1">
                    <p className="font-medium">Profile Created</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(
                        profile.created_at || Date.now()
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {profile.updated_at &&
                  profile.updated_at !== profile.created_at && (
                    <div className="flex items-center gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      <div className="flex-1">
                        <p className="font-medium">Profile Updated</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(profile.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )}
                {/* Placeholder for future activity */}
                <div className="text-center py-8 text-sm text-muted-foreground">
                  More activity coming soon...
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Badges */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Badges & Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Early Adopter Badge */}
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
                    <Trophy className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Early Adopter</p>
                    <p className="text-xs text-muted-foreground">
                      One of the first BasePersona users
                    </p>
                  </div>
                  <Badge variant="secondary">New</Badge>
                </div>

                {/* Placeholder for future badges */}
                <div className="text-center py-8 text-sm text-muted-foreground">
                  More badges coming soon...
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Metadata */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-muted-foreground mb-1">Token ID</dt>
                <dd className="font-mono">{profile.token_id}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground mb-1">Metadata URI</dt>
                <dd className="font-mono text-xs truncate">
                  {profile.metadata_uri?.slice(0, 40)}...
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground mb-1">Created</dt>
                <dd>
                  {new Date(
                    profile.created_at || Date.now()
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </dd>
              </div>
              {profile.updated_at && (
                <div>
                  <dt className="text-muted-foreground mb-1">Last Updated</dt>
                  <dd>
                    {new Date(profile.updated_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
