import { Request, Response, NextFunction } from "express";
import { databaseService } from "../services/database";
import { cacheService } from "../services/cache";

export class TipController {
  /**
   * GET /v1/tips/:address
   * Get all tips for an address (sent + received)
   */
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const cacheKey = `tips:all:${address.toLowerCase()}:${limit}:${offset}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }

      const result = await databaseService.getAllTips(address, limit, offset);

      cacheService.set(cacheKey, result, 60); // Cache for 1 minute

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

  /**
   * GET /v1/tips/:address/sent
   * Get tips sent by an address
   */
  async getSent(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const cacheKey = `tips:sent:${address.toLowerCase()}:${limit}:${offset}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }

      const result = await databaseService.getTipsSent(address, limit, offset);

      cacheService.set(cacheKey, result, 60);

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

  /**
   * GET /v1/tips/:address/received
   * Get tips received by an address
   */
  async getReceived(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const cacheKey = `tips:received:${address.toLowerCase()}:${limit}:${offset}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }

      const result = await databaseService.getTipsReceived(
        address,
        limit,
        offset
      );

      cacheService.set(cacheKey, result, 60);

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

export const tipController = new TipController();
