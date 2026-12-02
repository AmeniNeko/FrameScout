/**
 * 高德地图相关的 TypeScript 类型边界。
 *
 * 全局 `AMap` 命名空间来自 `@amap/amap-jsapi-types`（已加入 tsconfig "types"），
 * 官方类型缺少 `resize()`，这里补充运行期确实存在的方法，避免在业务代码里散落断言。
 */

export interface AMapSecurityConfig {
  /** 安全密钥（securityJsCode），仅本地开发；禁止进入生产构建产物。 */
  securityJsCode?: string
  /** 安全代理地址，生产环境使用；与 securityJsCode 二选一。 */
  serviceHost?: string
}

declare global {
  interface Window {
    _AMapSecurityConfig?: AMapSecurityConfig
  }
}

/** 带 `resize()` 的地图实例类型（官方类型声明中缺失该方法）。 */
export type AMapMapInstance = AMap.Map & { resize: () => void }

/** SDK 加载阶段可能出现的错误码。 */
export type AMapLoadErrorCode = 'MISSING_AMAP_KEY' | 'AMAP_LOAD_FAILED'
