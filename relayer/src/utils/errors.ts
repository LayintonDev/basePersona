export class RelayerError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message);
    this.name = "RelayerError";
  }
}

export class ValidationError extends RelayerError {
  constructor(message: string) {
    super(message, 400, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}

export class SignatureError extends RelayerError {
  constructor(message: string) {
    super(message, 401, "SIGNATURE_ERROR");
    this.name = "SignatureError";
  }
}

export class RateLimitError extends RelayerError {
  constructor(message: string) {
    super(message, 429, "RATE_LIMIT_ERROR");
    this.name = "RateLimitError";
  }
}

export class InsufficientFundsError extends RelayerError {
  constructor(message: string) {
    super(message, 503, "INSUFFICIENT_FUNDS");
    this.name = "InsufficientFundsError";
  }
}

export class TransactionError extends RelayerError {
  constructor(message: string) {
    super(message, 500, "TRANSACTION_ERROR");
    this.name = "TransactionError";
  }
}
