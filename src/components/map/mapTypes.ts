import type { LatLng } from '../../lib/geo'
import type { Location } from '../../types/location'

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
 * MapView props（说明书 §7.2）。
 *
 * - locations：由 App 注入的已校验地点列表，MapView 不负责抓取/校验数据；
 * - selectedLocationId：当前选中地点 ID，null 表示未选中；
 * - onSelectLocation：点击标记时回调，只传 id，避免 MapView 依赖详情数据结构。
 */
export interface MapViewProps {
  className?: string
  locations: Location[]
  selectedLocationId: string | null
  onSelectLocation: (locationId: string) => void
  onMapReady?: () => void
  onMapError?: (error: MapViewError) => void
}

export type { LatLng }
