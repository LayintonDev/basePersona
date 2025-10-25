"use client";

import { useAccount } from "wagmi";
import Link from "next/link";
import { useBasename } from "@/lib/hooks/useBasename";
import { WalletButton } from "@/components/layout/WalletButton";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Award,
  DollarSign,
  Activity,
  ArrowRight,
  Loader2,
} from "lucide-react";

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const { hasBasename, hasProfile, handle, isLoading } = useBasename();

  // DEBUG LOGGING
  console.log("🔍 DASHBOARD DEBUG:", {
    address,
    isConnected,
    hasBasename,
    hasProfile,
    handle,
    isLoading,
    timestamp: new Date().toISOString(),
  });

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl text-center">
        <div className="mb-8">
          <User className="h-20 w-20 mx-auto text-muted-foreground" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Connect Your Wallet</h1>
        <p className="text-muted-foreground mb-8">
          Connect your wallet to view your BasePersona dashboard and manage your
          onchain identity.
        </p>
        <WalletButton />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl text-center">
        <Loader2 className="h-12 w-12 mx-auto animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading your profile...</p>
      </div>
    );
  }

  // No profile yet - show onboarding CTA
  if (!hasBasename || !hasProfile) {
    console.log("⚠️ SHOWING ONBOARDING because:", { hasBasename, hasProfile });
    return (
      <div className="container mx-auto px-4 py-24 max-w-3xl">
        <Card>
          <CardHeader className="text-center">
            <div className="mb-4">
              <User className="h-16 w-16 mx-auto text-primary" />
            </div>
            <CardTitle className="text-3xl">Welcome to BasePersona!</CardTitle>
            <CardDescription className="text-lg">
              Let's create your onchain identity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">1. Claim Basename</h3>
                  {hasBasename ? (
                    <Badge variant="default" className="bg-green-600">
                      ✓ Done
                    </Badge>
                  ) : (
                    <Badge variant="secondary">Todo</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Get your unique .base.eth name - completely gasless!
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">2. Create Profile</h3>
                  {hasProfile ? (
                    <Badge variant="default" className="bg-green-600">
                      ✓ Done
                    </Badge>
                  ) : hasBasename ? (
                    <Badge variant="secondary">Ready</Badge>
                  ) : (
                    <Badge variant="outline">Locked</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Mint your ProfileSBT and add your bio
                </p>
              </div>
            </div>

            <div className="pt-4 border-t">
              <h4 className="font-medium mb-2">What you'll get:</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Your unique onchain identity on Base
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Earn reputation badges through activity
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Receive tips from the community
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Build trust across Base apps
                </li>
              </ul>
            </div>

            <Button className="w-full" size="lg" asChild>
              <Link href="/onboarding">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Has profile - show dashboard
  console.log("✅ SHOWING DASHBOARD for:", { handle, hasBasename, hasProfile });
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Manage your BasePersona identity.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Reputation Score
            </CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">No activity yet</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Badges Earned</CardTitle>
            <Badge className="h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              Start earning badges
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tips Received</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0 ETH</div>
            <p className="text-xs text-muted-foreground">Lifetime earnings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Recent Activity
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Profile Section */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Your Profile</CardTitle>
              <CardDescription>
                {hasBasename && hasProfile
                  ? `Welcome back, ${handle}! Your profile is all set.`
                  : "Your BasePersona profile is not set up yet. Let's get started!"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Wallet Address</p>
                    <p className="text-sm text-muted-foreground">
                      {address?.slice(0, 6)}...{address?.slice(-4)}
                    </p>
                  </div>
                  <Badge variant="secondary">Not Verified</Badge>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Basename</p>
                    <p className="text-sm text-muted-foreground">
                      {hasBasename ? `${handle}.base.eth` : "Not claimed yet"}
                    </p>
                  </div>
                  {hasBasename ? (
                    <Badge variant="default" className="bg-green-600">
                      ✓ Claimed
                    </Badge>
                  ) : (
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/onboarding">Claim Now</Link>
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Profile SBT</p>
                    <p className="text-sm text-muted-foreground">
                      {hasProfile ? "Minted" : "Not minted"}
                    </p>
                  </div>
                  {hasProfile ? (
                    <Badge variant="default" className="bg-green-600">
                      ✓ Minted
                    </Badge>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      asChild
                      disabled={!hasBasename}
                    >
                      <Link href="/onboarding">Mint Profile</Link>
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Activity Feed */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest onchain actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Activity className="h-12 w-12 mx-auto mb-2" />
                <p className="text-sm">No activity yet</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
