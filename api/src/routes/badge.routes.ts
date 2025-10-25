import { Router } from "express";
import { badgeController } from "../controllers/badge.controller";

const router = Router();

/**
 * @route GET /v1/badges/:address
 * @desc Get badges for an address
 */
router.get("/:address", badgeController.getByAddress.bind(badgeController));

export default router;
