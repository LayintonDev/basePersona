import { Router } from "express";
import profileRoutes from "./profile.routes";
import reputationRoutes from "./reputation.routes";
import tipRoutes from "./tip.routes";
import badgeRoutes from "./badge.routes";
import feedRoutes from "./feed.routes";
import followRoutes from "./follow.routes";

const router = Router();

// Mount routes
router.use("/profile", profileRoutes);
router.use("/profiles", profileRoutes); // Alias for profile routes
router.use("/reputation", reputationRoutes);
router.use("/tips", tipRoutes);
router.use("/badges", badgeRoutes);
router.use("/feed", feedRoutes);
router.use("/follows", followRoutes);

// Health check
router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "BasePersona API is running",
    timestamp: new Date().toISOString(),
  });
});

export default router;
