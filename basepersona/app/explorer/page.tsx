"use client";

import { useState, useEffect } from "react";
import { getAllProfiles, searchProfiles } from "@/lib/api/profiles";
import { Profile } from "@/lib/api/types";
import { ProfileCard } from "@/components/profile/ProfileCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useDebounce } from "@/lib/hooks/useDebounce";

export default function ExplorerPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(searchQuery, 500);

  // Fetch profiles
  useEffect(() => {
    const fetchProfiles = async () => {
      setIsLoading(true);
      setError(null);

      try {
        let data;
        if (debouncedSearch.trim()) {
          // Search profiles
          data = await searchProfiles(debouncedSearch);
        } else {
          // Get all profiles
          data = await getAllProfiles();
        }
        setProfiles(data || []);
      } catch (err) {
        console.error("Error fetching profiles:", err);
        setError("Failed to load profiles. Please try again later.");
        setProfiles([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfiles();
  }, [debouncedSearch]);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Explore Profiles</h1>
        <p className="text-muted-foreground">
          Discover BasePersona users and their onchain reputation.
        </p>
      </div>

      {/* Search */}
      <div className="mb-8">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by Basename or wallet address..."
            className="pl-10 h-12"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      )}

      {/* Profiles Grid */}
      {!isLoading && profiles.length > 0 && (
        <div>
          <div className="mb-4 text-sm text-muted-foreground">
            {searchQuery
              ? `Found ${profiles.length} profile${
                  profiles.length !== 1 ? "s" : ""
                }`
              : `Showing ${profiles.length} profile${
                  profiles.length !== 1 ? "s" : ""
                }`}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {profiles.map((profile) => (
              <ProfileCard key={profile.address} profile={profile} compact />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && profiles.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {searchQuery ? "No Profiles Found" : "No Profiles Yet"}
            </CardTitle>
            <CardDescription>
              {searchQuery
                ? `No profiles match "${searchQuery}"`
                : "Be the first to create a BasePersona profile!"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-20 w-20 mx-auto mb-4" />
              <p className="text-lg mb-2">
                {searchQuery
                  ? "Try a different search term"
                  : "The community is just getting started"}
              </p>
              <p className="text-sm">
                {searchQuery
                  ? "Search by Basename (e.g., 'alice') or wallet address"
                  : "Connect your wallet and create your profile to appear here."}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
