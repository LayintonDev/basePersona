import { Request, Response, NextFunction } from "express";
import { databaseService } from "../services/database";
import { cacheService } from "../services/cache";

export class BadgeController {
  /**
   * GET /v1/badges/:address
   * Get badges for an address
   */
  async getByAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const cacheKey = `badges:${address.toLowerCase()}:${limit}:${offset}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }

      const result = await databaseService.getBadges(address, limit, offset);

      cacheService.set(cacheKey, result);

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

export const badgeController = new BadgeController();
