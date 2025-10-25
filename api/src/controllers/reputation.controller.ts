import { Request, Response, NextFunction } from "express";
import { databaseService } from "../services/database";
import { cacheService } from "../services/cache";

export class ReputationController {
  /**
   * GET /v1/reputation/:address
   * Get reputation for an address
   */
  async getByAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const cacheKey = `reputation:${address.toLowerCase()}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          cached: true,
        });
      }

      const reputation = await databaseService.getReputation(address);

      if (!reputation) {
        // Return default reputation if not found
        return res.json({
          success: true,
          data: {
            address: address.toLowerCase(),
            score: 0,
            tier: 0,
            tips_received: 0,
            tips_sent: 0,
            badges_count: 0,
          },
          cached: false,
        });
      }

      cacheService.set(cacheKey, reputation);

      return res.json({
        success: true,
        data: reputation,
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const reputationController = new ReputationController();
