// 平台服务抽象（业务层不直接调用浏览器/小程序专有 API）

import type { StorageAdapter } from './StorageAdapter';
import type { HttpAdapter } from './HttpAdapter';

export type PlatformKind = 'web' | 'wechat';

export interface PlatformService {
  readonly kind: PlatformKind;
  readonly storage: StorageAdapter;
  readonly http: HttpAdapter;
}
