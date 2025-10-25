import NodeCache from "node-cache";
import { config } from "../config";
import { logger } from "../utils/logger";

class CacheService {
  private cache: NodeCache;

  constructor() {
    this.cache = new NodeCache({
      stdTTL: config.cache.ttl,
      checkperiod: config.cache.checkPeriod,
      useClones: false, // Better performance, be careful with mutations
    });

    this.cache.on("set", (key) => {
      logger.debug(`Cache SET: ${key}`);
    });

    this.cache.on("expired", (key) => {
      logger.debug(`Cache EXPIRED: ${key}`);
    });

    logger.info("✅ Cache service initialized", {
      ttl: config.cache.ttl,
      checkPeriod: config.cache.checkPeriod,
    });
  }

  get<T>(key: string): T | undefined {
    const value = this.cache.get<T>(key);
    if (value !== undefined) {
      logger.debug(`Cache HIT: ${key}`);
    } else {
      logger.debug(`Cache MISS: ${key}`);
    }
    return value;
  }

  set<T>(key: string, value: T, ttl?: number): boolean {
    return this.cache.set(key, value, ttl || config.cache.ttl);
  }

  delete(key: string): number {
    return this.cache.del(key);
  }

  deleteByPattern(pattern: string): number {
    const keys = this.cache.keys().filter((key) => key.includes(pattern));
    return this.cache.del(keys);
  }

  flush(): void {
    this.cache.flushAll();
    logger.info("Cache flushed");
  }

  getStats() {
    return this.cache.getStats();
  }
}

export const cacheService = new CacheService();
