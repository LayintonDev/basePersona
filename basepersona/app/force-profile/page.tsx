"use client";

import { ProfileCreation } from "@/components/profile/ProfileCreation";
import { useAccount } from "wagmi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ForceProfilePage() {
  const { address, isConnected } = useAccount();

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-24 max-w-2xl">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-lg">Please connect your wallet first.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle>Force Create Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              This page bypasses all redirect logic and cache checks. Use this
              to create your profile even if the system thinks you don't have a
              Basename.
            </p>
            <div className="text-xs font-mono space-y-1 bg-muted p-3 rounded">
              <div>
                <span className="text-muted-foreground">Address:</span>{" "}
                {address}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Creation Form */}
        <ProfileCreation />

        {/* Instructions */}
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm space-y-2">
              <p className="font-semibold">What happens when you submit:</p>
              <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                <li>Your data is uploaded to IPFS (via Pinata)</li>
                <li>A gasless transaction mints your ProfileSBT</li>
                <li>
                  You'll see a "Relayer" or "Paymaster" badge (no gas needed!)
                </li>
                <li>After success, you can visit your profile page</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
