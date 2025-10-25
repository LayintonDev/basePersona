import { Router } from "express";
import { profileController } from "../controllers/profile.controller";

const router = Router();

/**
 * @route GET /v1/profiles
 * @desc Get all profiles with pagination
 */
router.get("/", profileController.getAll.bind(profileController));

/**
 * @route GET /v1/profiles/search?q=query
 * @desc Search profiles by handle
 */
router.get("/search", profileController.search.bind(profileController));

/**
 * @route GET /v1/profile/address/:address
 * @desc Get profile by wallet address
 */
router.get(
  "/address/:address",
  profileController.getByAddress.bind(profileController)
);

/**
 * @route GET /v1/profile/:handle
 * @desc Get profile by handle
 */
router.get("/:handle", profileController.getByHandle.bind(profileController));

export default router;
