import type {
  StorageAdapter,
  HttpAdapter,
  HttpRequest,
  PlatformService,
} from '@wr/shared';

/** Web 平台存储实现（localStorage） */
export class WebStorageAdapter implements StorageAdapter {
  get<T>(key: string): T | null {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    localStorage.removeItem(key);
  }

  clear(): void {
    localStorage.clear();
  }
}

/** Web 平台 HTTP 实现（fetch） */
export class FetchHttpAdapter implements HttpAdapter {
  async request<T>(req: HttpRequest): Promise<T> {
    const res = await fetch(req.url, {
      method: req.method ?? 'GET',
      headers: { 'Content-Type': 'application/json', ...req.headers },
      body: req.body === undefined ? undefined : JSON.stringify(req.body),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  }
}

export const webPlatform: PlatformService = {
  kind: 'web',
  storage: new WebStorageAdapter(),
  http: new FetchHttpAdapter(),
};
