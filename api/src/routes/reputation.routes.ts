import { Router } from "express";
import { reputationController } from "../controllers/reputation.controller";

const router = Router();

/**
 * @route GET /v1/reputation/:address
 * @desc Get reputation for an address
 */
router.get(
  "/:address",
  reputationController.getByAddress.bind(reputationController)
);

export default router;
