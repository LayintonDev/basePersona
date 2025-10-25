"use client";

import { ClaimBasename } from "@/components/basename/ClaimBasename";
import { ProfileCreation } from "@/components/profile/ProfileCreation";
import { useBasename } from "@/lib/hooks/useBasename";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function OnboardingPage() {
  const { isLoading, hasBasename, hasProfile, handle } = useBasename();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl">
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </CardContent>
        </Card>
      </div>
    );
  }

  // Already onboarded - redirect to profile (only if both exist)
  if (hasBasename && hasProfile && handle) {
    if (typeof window !== "undefined") {
      window.location.href = `/profile/${handle}`;
    }
    return null;
  }

  // Edge case: Has profile but no basename (shouldn't happen normally)
  // Allow them to claim basename first
  console.log("Onboarding state:", { hasBasename, hasProfile, handle });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">Welcome to BasePersona</h1>
          <p className="text-lg text-muted-foreground">
            Let's set up your onchain identity in 2 simple steps
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                hasBasename
                  ? "bg-green-600 text-white"
                  : "bg-primary text-primary-foreground"
              }`}
            >
              1
            </div>
            <span className="font-medium">Claim Basename</span>
          </div>
          <div className="w-12 h-0.5 bg-border" />
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                hasBasename && !hasProfile
                  ? "bg-primary text-primary-foreground"
                  : hasProfile
                  ? "bg-green-600 text-white"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              2
            </div>
            <span className="font-medium">Create Profile</span>
          </div>
        </div>

        {/* Step 1: Claim Basename */}
        <div>
          <ClaimBasename />
        </div>

        {/* Step 2: Create Profile */}
        {/* TEMPORARY FIX: Always show profile creation if wallet is connected */}
        {(hasBasename || true) && (
          <div>
            <ProfileCreation />
          </div>
        )}
      </div>
    </div>
  );
}
