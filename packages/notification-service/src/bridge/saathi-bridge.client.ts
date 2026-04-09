import axios, { AxiosInstance } from 'axios';

export class SaathiBridgeClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: process.env.SAATHI_BRIDGE_URL || 'http://localhost:8000',
      timeout: 30000,
      headers: {
        'Authorization': `Bearer ${process.env.SAATHI_BRIDGE_API_KEY || 'dummy_key'}`,
        'Content-Type': 'application/json',
        'X-Source': 'verifarm-backend',
      }
    });

    // Retry interceptor — 3 attempts, 500ms backoff
    this.client.interceptors.response.use(
      res => res,
      async (err) => {
        const config = err.config;
        if (!config) throw err;
        
        if (!config.__retryCount) config.__retryCount = 0;
        if (config.__retryCount >= 3) throw err;
        
        config.__retryCount++;
        await new Promise(r => setTimeout(r, 500 * config.__retryCount));
        
        return this.client(config);
      }
    );
  }

  async post(path: string, body: object): Promise<any> {
    const res = await this.client.post(path, body);
    return res.data;
  }

  async get(path: string): Promise<any> {
    const res = await this.client.get(path);
    return res.data;
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.client.get('/health');
      return true;
    } catch {
      return false;
    }
  }
}

export const bridgeClient = new SaathiBridgeClient();
