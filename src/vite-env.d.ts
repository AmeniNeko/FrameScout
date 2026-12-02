/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AMAP_KEY?: string
  readonly VITE_AMAP_SECURITY_CODE?: string
  readonly VITE_AMAP_SERVICE_HOST?: string
  readonly VITE_AMAP_MAP_STYLE?: string
  /** 兼容简写变量名，等价于 VITE_AMAP_MAP_STYLE。 */
  readonly VITE_AMAP_STYLE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
