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
 * 一次「聚焦地点」请求。
 *
 * 用 seq 区分重复请求（同一个地点连续点两次卡片也应再次聚焦），
 * 由 App 递增后传入，MapView 在 effect 里消费。
 */
export interface FocusRequest {
  locationId: string
  seq: number
}

/**
 * 用户在地图上的定位结果（GCJ-02）。
 *
 * 只存位置用于画点与「回到我的位置」，不落盘、不上传。
 */
export interface UserLocation {
  lat: number
  lng: number
  accuracy: number | null
}

/**
 * 一次「改变地图视野」请求。
 *
 * 用于两类场景：定位成功后把默认视野移到用户位置；点击「回到默认视野」。
 * 同样用 seq 区分重复请求，由 App 递增后传入，MapView 在 effect 里消费。
 */
export interface ViewRequest {
  lat: number
  lng: number
  zoom: number
  seq: number
}

/**
 * MapView props（说明书 §7.2）。
 *
 * - locations：由 App 注入的已校验地点列表，MapView 不负责抓取/校验数据；
 * - selectedLocationId：当前选中地点 ID，null 表示未选中；
 * - onSelectLocation：点击标记时回调，只传 id，避免 MapView 依赖详情数据结构；
 * - focusRequest：聚焦请求（侧栏卡片点击等），由 MapView 消费并执行动画；
 * - viewRequest：改变默认视野的请求（定位跟随 / 回到默认视野）；
 * - userLocation：可选用户定位结果，仅用于画点；null 表示尚未定位；
 * - zoomLevel / onZoomLevelChange：缩放档位（idea.md 第 7 条）的外部受控值；
 *   App 维护当前缩放级别，MapView 在档位变化时设置地图缩放，并在缩放变化时回调。
 */
export interface MapViewProps {
  className?: string
  locations: Location[]
  selectedLocationId: string | null
  onSelectLocation: (locationId: string) => void
  focusRequest?: FocusRequest | null
  viewRequest?: ViewRequest | null
  userLocation?: UserLocation | null
  zoomLevel?: number
  onZoomLevelChange?: (zoom: number) => void
  onMapReady?: () => void
  onMapError?: (error: MapViewError) => void
}

export type { LatLng }
