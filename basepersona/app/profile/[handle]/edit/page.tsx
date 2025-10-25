"use client";

import { use } from "react";
import { useAccount } from "wagmi";
import { useProfileWithFallback } from "@/lib/hooks/useProfileWithFallback";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

interface EditProfilePageProps {
  params: Promise<{ handle: string }>;
}

export default function EditProfilePage({ params }: EditProfilePageProps) {
  const { handle } = use(params);
  const router = useRouter();
  const { address: connectedAddress, isConnected } = useAccount();
  const { data: profile, isLoading, error } = useProfileWithFallback(handle);

  // Redirect if not connected
  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Alert variant="destructive">
          <Lock className="h-4 w-4" />
          <AlertTitle>Authentication Required</AlertTitle>
          <AlertDescription>
            Please connect your wallet to edit this profile.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Profile Not Found</AlertTitle>
          <AlertDescription>
            The profile &ldquo;{handle}&rdquo; does not exist or could not be
            loaded.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Check if user owns this profile
  const isOwner =
    connectedAddress?.toLowerCase() === profile.address.toLowerCase();

  if (!isOwner) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Alert variant="destructive">
          <Lock className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You can only edit your own profile. This profile belongs to{" "}
            {profile.address.slice(0, 6)}...{profile.address.slice(-4)}.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Edit Profile</h1>
        <p className="text-muted-foreground mt-2">
          Editing: {profile.handle}.base.eth
        </p>
      </div>
      <ProfileEditor profile={profile} />
    </div>
  );
}
