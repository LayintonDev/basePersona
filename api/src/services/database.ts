import {
  getSupabaseClient,
  Profile,
  Reputation,
  Tip,
  Badge,
  ActivityFeedItem,
  Follow,
  Activity,
  Notification,
  FollowStats,
} from "./supabase";
import { logger } from "../utils/logger";

export class DatabaseService {
  /**
   * Get profile by handle
   */
  async getProfileByHandle(handle: string): Promise<Profile | null> {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("handle", handle)
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          // No rows returned
          return null;
        }
        throw error;
      }

      return data;
    } catch (error) {
      logger.error("Error fetching profile by handle", { handle, error });
      throw error;
    }
  }

  /**
   * Get profile by wallet address
   */
  async getProfileByAddress(address: string): Promise<Profile | null> {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("address", address.toLowerCase())
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          return null;
        }
        throw error;
      }

      return data;
    } catch (error) {
      logger.error("Error fetching profile by address", { address, error });
      throw error;
    }
  }

  /**
   * Get reputation for an address
   */
  async getReputation(address: string): Promise<Reputation | null> {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("reputation")
        .select("*")
        .eq("address", address.toLowerCase())
        .single();

      if (error) {
        if (error.code === "PGRST116") {
          return null;
        }
        throw error;
      }

      return data;
    } catch (error) {
      logger.error("Error fetching reputation", { address, error });
      throw error;
    }
  }

  /**
   * Get tips sent by an address
   */
  async getTipsSent(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ tips: Tip[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      // Get total count
      const { count } = await supabase
        .from("tips")
        .select("*", { count: "exact", head: true })
        .eq("from_address", address.toLowerCase());

      // Get paginated data
      const { data, error } = await supabase
        .from("tips")
        .select("*")
        .eq("from_address", address.toLowerCase())
        .order("timestamp", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        tips: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching tips sent", { address, error });
      throw error;
    }
  }

  /**
   * Get tips received by an address
   */
  async getTipsReceived(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ tips: Tip[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      const { count } = await supabase
        .from("tips")
        .select("*", { count: "exact", head: true })
        .eq("to_address", address.toLowerCase());

      const { data, error } = await supabase
        .from("tips")
        .select("*")
        .eq("to_address", address.toLowerCase())
        .order("timestamp", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        tips: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching tips received", { address, error });
      throw error;
    }
  }

  /**
   * Get all tips for an address (sent + received)
   */
  async getAllTips(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ tips: Tip[]; total: number }> {
    try {
      const supabase = getSupabaseClient();
      const normalizedAddress = address.toLowerCase();

      const { count } = await supabase
        .from("tips")
        .select("*", { count: "exact", head: true })
        .or(
          `from_address.eq.${normalizedAddress},to_address.eq.${normalizedAddress}`
        );

      const { data, error } = await supabase
        .from("tips")
        .select("*")
        .or(
          `from_address.eq.${normalizedAddress},to_address.eq.${normalizedAddress}`
        )
        .order("timestamp", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        tips: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching all tips", { address, error });
      throw error;
    }
  }

  /**
   * Get badges for an address
   */
  async getBadges(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ badges: Badge[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      const { count } = await supabase
        .from("badges")
        .select("*", { count: "exact", head: true })
        .eq("address", address.toLowerCase());

      const { data, error } = await supabase
        .from("badges")
        .select("*")
        .eq("address", address.toLowerCase())
        .order("issued_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        badges: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching badges", { address, error });
      throw error;
    }
  }

  /**
   * Get activity feed (recent events across all contracts)
   */
  async getActivityFeed(
    limit: number = 50,
    offset: number = 0
  ): Promise<{ activities: ActivityFeedItem[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      // Get recent tips
      const { data: tips } = await supabase
        .from("tips")
        .select("*")
        .order("timestamp", { ascending: false })
        .limit(limit);

      // Get recent badges
      const { data: badges } = await supabase
        .from("badges")
        .select("*")
        .order("timestamp", { ascending: false })
        .limit(limit);

      // Get recent profiles
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      // Combine and format
      const activities: ActivityFeedItem[] = [];

      tips?.forEach((tip) => {
        activities.push({
          id: tip.id,
          type: "tip",
          tx_hash: tip.tx_hash,
          from_address: tip.from_address,
          to_address: tip.to_address,
          amount: tip.amount,
          timestamp: tip.timestamp,
          block_number: tip.block_number,
        });
      });

      badges?.forEach((badge) => {
        activities.push({
          id: badge.id,
          type: "badge",
          tx_hash: badge.tx_hash,
          to_address: badge.recipient,
          badge_tier: badge.badge_tier,
          timestamp: badge.timestamp,
          block_number: badge.block_number,
        });
      });

      profiles?.forEach((profile) => {
        activities.push({
          id: profile.id,
          type: "profile",
          tx_hash: "", // Profiles don't have tx_hash in the schema
          address: profile.address,
          handle: profile.handle,
          timestamp: profile.created_at,
          block_number: 0, // Profiles don't have block_number
        });
      });

      // Sort by timestamp
      activities.sort(
        (a, b) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      // Paginate
      const paginatedActivities = activities.slice(offset, offset + limit);

      return {
        activities: paginatedActivities,
        total: activities.length,
      };
    } catch (error) {
      logger.error("Error fetching activity feed", { error });
      throw error;
    }
  }

  /**
   * Get all profiles (with pagination)
   */
  async getAllProfiles(
    limit: number = 50,
    offset: number = 0
  ): Promise<{ profiles: Profile[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      const { count } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        profiles: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching all profiles", { error });
      throw error;
    }
  }

  /**
   * Search profiles by handle (partial match)
   */
  async searchProfiles(query: string, limit: number = 20): Promise<Profile[]> {
    try {
      const supabase = getSupabaseClient();

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .ilike("handle", `%${query}%`)
        .limit(limit);

      if (error) throw error;

      return data || [];
    } catch (error) {
      logger.error("Error searching profiles", { query, error });
      throw error;
    }
  }

  // ============================================================================
  // SOCIAL FEATURES METHODS
  // ============================================================================

  /**
   * Follow a user
   */
  async followUser(
    followerAddress: string,
    followingAddress: string
  ): Promise<void> {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("follows").insert({
        follower_address: followerAddress.toLowerCase(),
        following_address: followingAddress.toLowerCase(),
      });

      if (error) throw error;

      // Create activity
      await this.createActivity({
        user_address: followerAddress.toLowerCase(),
        activity_type: "follow",
        metadata: { following_address: followingAddress.toLowerCase() },
      });

      logger.info("User followed", { followerAddress, followingAddress });
    } catch (error) {
      logger.error("Error following user", {
        followerAddress,
        followingAddress,
        error,
      });
      throw error;
    }
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(
    followerAddress: string,
    followingAddress: string
  ): Promise<void> {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("follows")
        .delete()
        .eq("follower_address", followerAddress.toLowerCase())
        .eq("following_address", followingAddress.toLowerCase());

      if (error) throw error;

      // Create activity
      await this.createActivity({
        user_address: followerAddress.toLowerCase(),
        activity_type: "unfollow",
        metadata: { following_address: followingAddress.toLowerCase() },
      });

      logger.info("User unfollowed", { followerAddress, followingAddress });
    } catch (error) {
      logger.error("Error unfollowing user", {
        followerAddress,
        followingAddress,
        error,
      });
      throw error;
    }
  }

  /**
   * Get followers list for a user
   */
  async getFollowers(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ data: any[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      // Get followers with profile info
      const { data, error, count } = await supabase
        .from("follows")
        .select("follower_address, created_at, profiles!inner(*)", {
          count: "exact",
        })
        .eq("following_address", address.toLowerCase())
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching followers", { address, error });
      throw error;
    }
  }

  /**
   * Get following list for a user
   */
  async getFollowing(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ data: any[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      // Get following with profile info
      const { data, error, count } = await supabase
        .from("follows")
        .select("following_address, created_at, profiles!inner(*)", {
          count: "exact",
        })
        .eq("follower_address", address.toLowerCase())
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching following", { address, error });
      throw error;
    }
  }

  /**
   * Check if user is following another user
   */
  async isFollowing(
    followerAddress: string,
    followingAddress: string
  ): Promise<boolean> {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_address", followerAddress.toLowerCase())
        .eq("following_address", followingAddress.toLowerCase())
        .single();

      if (error) {
        if (error.code === "PGRST116") return false;
        throw error;
      }

      return !!data;
    } catch (error) {
      logger.error("Error checking follow status", {
        followerAddress,
        followingAddress,
        error,
      });
      throw error;
    }
  }

  /**
   * Get follow stats for a user
   */
  async getFollowStats(address: string): Promise<{
    followers_count: number;
    following_count: number;
  }> {
    try {
      const supabase = getSupabaseClient();

      // Get followers count
      const { count: followersCount, error: followersError } = await supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("following_address", address.toLowerCase());

      if (followersError) throw followersError;

      // Get following count
      const { count: followingCount, error: followingError } = await supabase
        .from("follows")
        .select("*", { count: "exact", head: true })
        .eq("follower_address", address.toLowerCase());

      if (followingError) throw followingError;

      return {
        followers_count: followersCount || 0,
        following_count: followingCount || 0,
      };
    } catch (error) {
      logger.error("Error fetching follow stats", { address, error });
      throw error;
    }
  }

  /**
   * Create an activity
   */
  async createActivity(activity: {
    user_address: string;
    activity_type: string;
    metadata: Record<string, any>;
    tx_hash?: string;
  }): Promise<void> {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from("activities").insert({
        user_address: activity.user_address.toLowerCase(),
        activity_type: activity.activity_type,
        metadata: activity.metadata,
        tx_hash: activity.tx_hash,
      });

      if (error) throw error;
    } catch (error) {
      logger.error("Error creating activity", { activity, error });
      // Don't throw - activities are non-critical
    }
  }

  /**
   * Get user's activity feed (from users they follow)
   */
  async getUserActivityFeed(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ data: any[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      // Get activities from followed users
      const { data: following } = await supabase
        .from("follows")
        .select("following_address")
        .eq("follower_address", address.toLowerCase());

      const followingAddresses =
        following?.map((f) => f.following_address) || [];
      followingAddresses.push(address.toLowerCase()); // Include own activities

      const { data, error, count } = await supabase
        .from("activities")
        .select("*", { count: "exact" })
        .in("user_address", followingAddresses)
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching user activity feed", { address, error });
      throw error;
    }
  }

  /**
   * Get user's own activities
   */
  async getUserActivities(
    address: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ data: any[]; total: number }> {
    try {
      const supabase = getSupabaseClient();

      const { data, error, count } = await supabase
        .from("activities")
        .select("*", { count: "exact" })
        .eq("user_address", address.toLowerCase())
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        data: data || [],
        total: count || 0,
      };
    } catch (error) {
      logger.error("Error fetching user activities", { address, error });
      throw error;
    }
  }

  /**
   * Get user notifications
   */
  async getNotifications(
    address: string,
    limit: number = 50,
    offset: number = 0,
    unreadOnly: boolean = false
  ): Promise<{ data: any[]; total: number; unread_count: number }> {
    try {
      const supabase = getSupabaseClient();

      let query = supabase
        .from("notifications")
        .select("*", { count: "exact" })
        .eq("user_address", address.toLowerCase());

      if (unreadOnly) {
        query = query.eq("read", false);
      }

      const { data, error, count } = await query
        .order("created_at", { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      // Get unread count
      const { count: unreadCount } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_address", address.toLowerCase())
        .eq("read", false);

      return {
        data: data || [],
        total: count || 0,
        unread_count: unreadCount || 0,
      };
    } catch (error) {
      logger.error("Error fetching notifications", { address, error });
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationRead(notificationId: string): Promise<void> {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("id", notificationId);

      if (error) throw error;
    } catch (error) {
      logger.error("Error marking notification as read", {
        notificationId,
        error,
      });
      throw error;
    }
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllNotificationsRead(address: string): Promise<void> {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("notifications")
        .update({ read: true })
        .eq("user_address", address.toLowerCase())
        .eq("read", false);

      if (error) throw error;
    } catch (error) {
      logger.error("Error marking all notifications as read", {
        address,
        error,
      });
      throw error;
    }
  }

  /**
   * Delete a notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from("notifications")
        .delete()
        .eq("id", notificationId);

      if (error) throw error;
    } catch (error) {
      logger.error("Error deleting notification", { notificationId, error });
      throw error;
    }
  }
}

export const databaseService = new DatabaseService();
