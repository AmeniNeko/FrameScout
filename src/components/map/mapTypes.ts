import type { AMapMapInstance } from '../../lib/amap/amapTypes'
import type { LatLng } from '../../lib/geo'

export type MapViewStatus = 'loading' | 'ready' | 'error'

export type MapErrorCode = 'MISSING_AMAP_KEY' | 'AMAP_LOAD_FAILED' | 'MAP_INIT_FAILED'

export interface MapViewError {
  code: MapErrorCode
  message: string
}

export type MapViewState =
  | { status: 'loading' }
  | { status: 'ready' }
  | { status: 'error'; error: MapViewError }

/**
 * 阶段 1 的最小 props。
 *
 * 说明书 §7.2 中的 locations / selectedLocationId / onSelectLocation 依赖
 * 阶段 2 才定义的 Location 类型，届时再扩展本接口（见阶段报告中的说明）。
 */
export interface MapViewProps {
  className?: string
  onReady?: (map: AMapMapInstance) => void
  onError?: (error: MapViewError) => void
}

export type { LatLng }
