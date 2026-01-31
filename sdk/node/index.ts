/**
 * Easy Enrichment SDK
 * Official Node.js/TypeScript client for the Easy Enrichment API.
 * https://easyenrichment.com
 */

const BASE_URL = 'https://api.easyenrichment.com';

// ─── Types ───────────────────────────────────────────────────

export interface EnrichmentResult {
  merchant_name: string;
  category: string;
  categories: string[];
  subcategory: string;
  business_type: string;
  mcc_code: string;
  is_chain: boolean;
  is_subscription: boolean;
  is_online_only: boolean;
  domain: string;
  logo_url: string;
  brand_id: string;
  country: string;
  contact_phone: string;
  contact_email: string;
  support_url: string;
  co2_category: 'low' | 'medium' | 'high';
  confidence: number;
  description: string;
}

export interface BillingInfo {
  cost_cents: number;
  balance_cents: number;
}

export interface EnrichResponse {
  success: true;
  data: EnrichmentResult;
  billing: BillingInfo;
}

export interface BatchResult {
  results: EnrichmentResult[];
}

export interface BatchResponse {
  success: true;
  data: BatchResult;
  billing: BillingInfo;
}

export interface UsageResponse {
  success: true;
  data: {
    total_requests: number;
    requests_today: number;
    balance: number;
  };
}

export interface BalanceResponse {
  success: true;
  data: {
    balance: number;
    currency: string;
  };
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export interface EasyEnrichmentOptions {
  /** Your API key from https://easyenrichment.com/dashboard */
  apiKey: string;
  /** Custom base URL (default: https://api.easyenrichment.com) */
  baseUrl?: string;
  /** Request timeout in milliseconds (default: 30000) */
  timeout?: number;
}

// ─── Errors ──────────────────────────────────────────────────

export class EasyEnrichmentError extends Error {
  code: string;
  status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'EasyEnrichmentError';
    this.code = code;
    this.status = status;
  }
}

// ─── Client ──────────────────────────────────────────────────

export class EasyEnrichment {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;

  constructor(options: EasyEnrichmentOptions) {
    if (!options.apiKey) {
      throw new Error(
        'API key is required. Get yours at https://easyenrichment.com/dashboard'
      );
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl || BASE_URL).replace(/\/$/, '');
    this.timeout = options.timeout || 30000;
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);

    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        method,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
          'User-Agent': 'easyenrichment-node/1.0.0',
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const data = await res.json() as T | ErrorResponse;

      if (!res.ok || ('success' in (data as any) && !(data as any).success)) {
        const err = data as ErrorResponse;
        throw new EasyEnrichmentError(
          err.error?.message || `Request failed with status ${res.status}`,
          err.error?.code || 'UNKNOWN_ERROR',
          res.status
        );
      }

      return data as T;
    } catch (error) {
      if (error instanceof EasyEnrichmentError) throw error;
      if ((error as any)?.name === 'AbortError') {
        throw new EasyEnrichmentError('Request timed out', 'TIMEOUT', 0);
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Enrich a single bank transaction description.
   *
   * @example
   * ```ts
   * const result = await client.enrich('AMZN MKTP US*2K4X9Y1Z0');
   * console.log(result.data.merchant_name); // "Amazon"
   * ```
   */
  async enrich(description: string): Promise<EnrichResponse> {
    if (!description || typeof description !== 'string') {
      throw new Error('Transaction description is required');
    }
    return this.request<EnrichResponse>('POST', '/enrich', { description });
  }

  /**
   * Enrich multiple transactions in a single request (max 100).
   * Each transaction is billed individually.
   *
   * @example
   * ```ts
   * const result = await client.enrichBatch([
   *   'NETFLIX.COM',
   *   'SPOTIFY SUBSCRIPTION',
   *   'UBER *TRIP'
   * ]);
   * result.data.results.forEach(r => console.log(r.merchant_name));
   * ```
   */
  async enrichBatch(transactions: string[]): Promise<BatchResponse> {
    if (!Array.isArray(transactions) || transactions.length === 0) {
      throw new Error('At least one transaction is required');
    }
    if (transactions.length > 100) {
      throw new Error('Maximum 100 transactions per batch request');
    }
    return this.request<BatchResponse>('POST', '/enrich/batch', { transactions });
  }

  /**
   * Get your current usage statistics.
   */
  async usage(): Promise<UsageResponse> {
    return this.request<UsageResponse>('GET', '/usage');
  }

  /**
   * Get your current account balance.
   */
  async balance(): Promise<BalanceResponse> {
    return this.request<BalanceResponse>('GET', '/payments/balance');
  }
}

// Default export
export default EasyEnrichment;
