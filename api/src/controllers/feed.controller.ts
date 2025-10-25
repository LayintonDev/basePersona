import { Request, Response, NextFunction } from "express";
import { databaseService } from "../services/database";
import { cacheService } from "../services/cache";

export class FeedController {
  /**
   * GET /v1/feed
   * Get activity feed (recent events across all contracts)
   */
  async getActivityFeed(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const cacheKey = `feed:${limit}:${offset}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }

      const result = await databaseService.getActivityFeed(limit, offset);

      cacheService.set(cacheKey, result, 30); // Cache for 30 seconds

      return res.json({
        success: true,
        ...result,
        pagination: {
          limit,
          offset,
          total: result.total,
        },
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const feedController = new FeedController();
