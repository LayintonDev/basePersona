import { logger } from "./logger";

export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const delay = baseDelay * Math.pow(2, attempt);

      logger.warn(
        `Attempt ${attempt + 1}/${maxRetries} failed, retrying in ${delay}ms`,
        { error: error.message }
      );

      if (attempt < maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}
