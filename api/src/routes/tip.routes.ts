import { Router } from "express";
import { tipController } from "../controllers/tip.controller";

const router = Router();

/**
 * @route GET /v1/tips/:address
 * @desc Get all tips for an address (sent + received)
 */
router.get("/:address", tipController.getAll.bind(tipController));

/**
 * @route GET /v1/tips/:address/sent
 * @desc Get tips sent by an address
 */
router.get("/:address/sent", tipController.getSent.bind(tipController));

/**
 * @route GET /v1/tips/:address/received
 * @desc Get tips received by an address
 */
router.get("/:address/received", tipController.getReceived.bind(tipController));

export default router;
