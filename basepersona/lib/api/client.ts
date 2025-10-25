// API Client Configuration

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3002/v1";

export class APIError extends Error {
  constructor(message: string, public status?: number, public data?: any) {
    super(message);
    this.name = "APIError";
  }
}

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, string | number>;
}

/**
 * Generic API request handler
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", headers = {}, body, params } = options;

  // Build URL with query params
  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const queryString = new URLSearchParams(
      Object.entries(params).map(([key, value]) => [key, String(value)])
    ).toString();
    url += `?${queryString}`;
  }

  // Build request options
  const fetchOptions: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  if (body && method !== "GET") {
    fetchOptions.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, fetchOptions);

    // Handle non-OK responses
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.error || `HTTP Error: ${response.status}`,
        response.status,
        errorData
      );
    }

    // Parse JSON response
    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }

    // Network or parsing errors
    throw new APIError(
      error instanceof Error ? error.message : "Unknown error occurred",
      undefined,
      error
    );
  }
}

/**
 * GET request helper
 */
export async function get<T>(
  endpoint: string,
  params?: Record<string, string | number>
): Promise<T> {
  return apiRequest<T>(endpoint, { method: "GET", params });
}

/**
 * POST request helper
 */
export async function post<T>(endpoint: string, body: any): Promise<T> {
  return apiRequest<T>(endpoint, { method: "POST", body });
}

/**
 * PUT request helper
 */
export async function put<T>(endpoint: string, body: any): Promise<T> {
  return apiRequest<T>(endpoint, { method: "PUT", body });
}

/**
 * DELETE request helper
 */
export async function del<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, { method: "DELETE" });
}
