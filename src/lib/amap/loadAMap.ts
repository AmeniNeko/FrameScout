import { load } from '@amap/amap-jsapi-loader'
import type { AMapLoadErrorCode, AMapSecurityConfig } from './amapTypes'

/** JSAPI 版本，按说明书锁定 2.0。 */
const AMAP_JSAPI_VERSION = '2.0'

/** 阶段 1 暂不加载插件；按需在后续阶段追加（如地图控件）。 */
const AMAP_PLUGINS: string[] = []

export class AMapLoadError extends Error {
  readonly code: AMapLoadErrorCode

  constructor(code: AMapLoadErrorCode, message: string) {
    super(message)
    this.name = 'AMapLoadError'
    this.code = code
  }
}

/**
 * 在首次加载 SDK 前注入安全配置（必须在 load 之前执行）。
 *
 * 优先级：
 * 1. VITE_AMAP_SERVICE_HOST：显式指定的代理地址（如自建代理）；
 * 2. VITE_AMAP_SECURITY_CODE：仅限本地开发的明文安全密钥；
 * 3. 生产构建默认使用同源代理 `/_AMapService`（Cloudflare Pages Function，
 *    见 functions/_AMapService/[[path]].ts），安全密钥由服务端注入。
 */
export function applyAMapSecurity(env: ImportMetaEnv = import.meta.env): void {
  const config: AMapSecurityConfig = {}
  const serviceHost = env.VITE_AMAP_SERVICE_HOST?.trim()
  const securityCode = env.VITE_AMAP_SECURITY_CODE?.trim()

  if (serviceHost) {
    config.serviceHost = serviceHost
  } else if (securityCode) {
    config.securityJsCode = securityCode
  } else if (env.PROD && typeof window !== 'undefined') {
    config.serviceHost = `${window.location.origin}/_AMapService`
  }

  if (Object.keys(config).length > 0) {
    window._AMapSecurityConfig = config
  }
}

let loaderPromise: Promise<typeof AMap> | null = null

/**
 * 单例加载高德地图 JSAPI：并发调用共享同一个 Promise，加载失败后允许重试。
 */
export function loadAMap(): Promise<typeof AMap> {
  if (loaderPromise) {
    return loaderPromise
  }

  const key = import.meta.env.VITE_AMAP_KEY?.trim()
  if (!key) {
    return Promise.reject(
      new AMapLoadError(
        'MISSING_AMAP_KEY',
        '未配置高德地图 Key：请在 .env.local 中设置 VITE_AMAP_KEY',
      ),
    )
  }

  applyAMapSecurity()

  loaderPromise = load({ key, version: AMAP_JSAPI_VERSION, plugins: AMAP_PLUGINS })
    .then((amap: typeof AMap) => {
      if (!amap || typeof amap.Map !== 'function') {
        throw new AMapLoadError('AMAP_LOAD_FAILED', '高德地图 SDK 加载失败，请检查网络或 Key 配置')
      }
      return amap
    })
    .catch((error: unknown) => {
      loaderPromise = null
      if (error instanceof AMapLoadError) {
        throw error
      }
      throw new AMapLoadError('AMAP_LOAD_FAILED', '高德地图 SDK 加载失败，请检查网络或 Key 配置')
    })

  return loaderPromise
}
