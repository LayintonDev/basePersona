import { Request, Response } from "express";
import { databaseService } from "../services/database";
import { logger } from "../utils/logger";

/**
 * @route   POST /v1/follows
 * @desc    Follow a user
 * @access  Public (with signature verification in middleware)
 */
export const followUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { followerAddress, followingAddress } = req.body;

    if (!followerAddress || !followingAddress) {
      res.status(400).json({
        success: false,
        error: "Follower and following addresses are required",
      });
      return;
    }

    if (followerAddress.toLowerCase() === followingAddress.toLowerCase()) {
      res.status(400).json({
        success: false,
        error: "Cannot follow yourself",
      });
      return;
    }

    await databaseService.followUser(followerAddress, followingAddress);

    res.status(200).json({
      success: true,
      message: "Successfully followed user",
    });
  } catch (error: any) {
    logger.error("Follow user error", { error: error.message });

    // Check for unique constraint violation (already following)
    if (error.code === "23505") {
      res.status(409).json({
        success: false,
        error: "Already following this user",
      });
      return;
    }

    res.status(500).json({
      success: false,
      error: "Failed to follow user",
    });
  }
};

/**
 * @route   DELETE /v1/follows/:address
 * @desc    Unfollow a user
 * @access  Public
 */
export const unfollowUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { address } = req.params;
    const { followerAddress } = req.body;

    if (!followerAddress) {
      res.status(400).json({
        success: false,
        error: "Follower address is required",
      });
      return;
    }

    await databaseService.unfollowUser(followerAddress, address);

    res.status(200).json({
      success: true,
      message: "Successfully unfollowed user",
    });
  } catch (error: any) {
    logger.error("Unfollow user error", { error: error.message });
    res.status(500).json({
      success: false,
      error: "Failed to unfollow user",
    });
  }
};

/**
 * @route   GET /v1/follows/:address/followers
 * @desc    Get list of followers for a user
 * @access  Public
 */
export const getFollowers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { address } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await databaseService.getFollowers(address, limit, offset);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: {
        total: result.total,
        limit,
        offset,
        hasMore: offset + limit < result.total,
      },
    });
  } catch (error: any) {
    logger.error("Get followers error", { error: error.message });
    res.status(500).json({
      success: false,
      error: "Failed to fetch followers",
    });
  }
};

/**
 * @route   GET /v1/follows/:address/following
 * @desc    Get list of users that an address is following
 * @access  Public
 */
export const getFollowing = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { address } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await databaseService.getFollowing(address, limit, offset);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: {
        total: result.total,
        limit,
        offset,
        hasMore: offset + limit < result.total,
      },
    });
  } catch (error: any) {
    logger.error("Get following error", { error: error.message });
    res.status(500).json({
      success: false,
      error: "Failed to fetch following",
    });
  }
};

/**
 * @route   GET /v1/follows/:address/stats
 * @desc    Get follow statistics for a user
 * @access  Public
 */
export const getFollowStats = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { address } = req.params;

    const stats = await databaseService.getFollowStats(address);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    logger.error("Get follow stats error", { error: error.message });
    res.status(500).json({
      success: false,
      error: "Failed to fetch follow stats",
    });
  }
};

/**
 * @route   GET /v1/follows/check
 * @desc    Check if user is following another user
 * @access  Public
 */
export const checkFollowStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { followerAddress, followingAddress } = req.query;

    if (!followerAddress || !followingAddress) {
      res.status(400).json({
        success: false,
        error: "Both follower and following addresses are required",
      });
      return;
    }

    const isFollowing = await databaseService.isFollowing(
      followerAddress as string,
      followingAddress as string
    );

    res.status(200).json({
      success: true,
      data: {
        isFollowing,
      },
    });
  } catch (error: any) {
    logger.error("Check follow status error", { error: error.message });
    res.status(500).json({
      success: false,
      error: "Failed to check follow status",
    });
  }
};
