import { Router } from "express";
import {
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  getFollowStats,
  checkFollowStatus,
} from "../controllers/follow.controller";

const router = Router();

/**
 * @swagger
 * /v1/follows:
 *   post:
 *     summary: Follow a user
 *     tags: [Follows]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - followerAddress
 *               - followingAddress
 *             properties:
 *               followerAddress:
 *                 type: string
 *               followingAddress:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully followed user
 *       400:
 *         description: Invalid request
 *       409:
 *         description: Already following this user
 */
router.post("/", followUser);

/**
 * @swagger
 * /v1/follows/{address}:
 *   delete:
 *     summary: Unfollow a user
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - followerAddress
 *             properties:
 *               followerAddress:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully unfollowed user
 */
router.delete("/:address", unfollowUser);

/**
 * @swagger
 * /v1/follows/{address}/followers:
 *   get:
 *     summary: Get followers list
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: List of followers
 */
router.get("/:address/followers", getFollowers);

/**
 * @swagger
 * /v1/follows/{address}/following:
 *   get:
 *     summary: Get following list
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: List of following
 */
router.get("/:address/following", getFollowing);

/**
 * @swagger
 * /v1/follows/{address}/stats:
 *   get:
 *     summary: Get follow statistics
 *     tags: [Follows]
 *     parameters:
 *       - in: path
 *         name: address
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Follow statistics
 */
router.get("/:address/stats", getFollowStats);

/**
 * @swagger
 * /v1/follows/check:
 *   get:
 *     summary: Check if user is following another user
 *     tags: [Follows]
 *     parameters:
 *       - in: query
 *         name: followerAddress
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: followingAddress
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Follow status
 */
router.get("/check", checkFollowStatus);

export default router;
