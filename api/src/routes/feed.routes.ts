import { Router } from "express";
import { feedController } from "../controllers/feed.controller";

const router = Router();

/**
 * @route GET /v1/feed
 * @desc Get activity feed (recent events)
 */
router.get("/", feedController.getActivityFeed.bind(feedController));

export default router;
