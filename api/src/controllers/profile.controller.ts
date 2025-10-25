import { Request, Response, NextFunction } from "express";
import { databaseService } from "../services/database";
import { cacheService } from "../services/cache";
import { logger } from "../utils/logger";

export class ProfileController {
  /**
   * GET /v1/profile/:handle
   * Get profile by handle
   */
  async getByHandle(req: Request, res: Response, next: NextFunction) {
    try {
      const { handle } = req.params;
      const cacheKey = `profile:handle:${handle}`;

      // Check cache
      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          cached: true,
        });
      }

      // Query database
      const profile = await databaseService.getProfileByHandle(handle);

      if (!profile) {
        return res.status(404).json({
          success: false,
          error: "Profile not found",
        });
      }

      // Cache result
      cacheService.set(cacheKey, profile);

      return res.json({
        success: true,
        data: profile,
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /v1/profile/address/:address
   * Get profile by wallet address
   */
  async getByAddress(req: Request, res: Response, next: NextFunction) {
    try {
      const { address } = req.params;
      const cacheKey = `profile:address:${address.toLowerCase()}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          cached: true,
        });
      }

      const profile = await databaseService.getProfileByAddress(address);

      if (!profile) {
        return res.status(404).json({
          success: false,
          error: "Profile not found",
        });
      }

      cacheService.set(cacheKey, profile);

      return res.json({
        success: true,
        data: profile,
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /v1/profiles
   * Get all profiles with pagination
   */
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const cacheKey = `profiles:all:${limit}:${offset}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          ...cached,
          cached: true,
        });
      }

      const result = await databaseService.getAllProfiles(limit, offset);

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
   * GET /v1/profiles/search?q=query
   * Search profiles by handle
   */
  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.q as string;
      const limit = parseInt(req.query.limit as string) || 20;

      if (!query || query.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: "Search query is required",
        });
      }

      const cacheKey = `profiles:search:${query}:${limit}`;

      const cached = cacheService.get(cacheKey);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
          cached: true,
        });
      }

      const profiles = await databaseService.searchProfiles(query, limit);

      cacheService.set(cacheKey, profiles, 120); // Cache for 2 minutes

      return res.json({
        success: true,
        data: profiles,
        cached: false,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();
