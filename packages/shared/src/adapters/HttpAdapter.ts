// 跨端 HTTP 抽象

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface HttpRequest {
  url: string;
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
}

export interface HttpAdapter {
  request<T>(req: HttpRequest): Promise<T>;
}
