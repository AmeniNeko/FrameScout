/**
 * 地点数据模型（说明书 §4.2）。
 *
 * 坐标统一为 GCJ-02（高德坐标系），数据中使用 `{ lat, lng }` 对象，
 * 仅在调用高德 API 的边界处转换为 `[lng, lat]` 数组。
 */
export interface Coordinates {
  lat: number
  lng: number
}

export interface PlaceImage {
  src: string
  alt: string
  caption?: string
}

export interface Location {
  id: string
  name: string
  coordinates: Coordinates
  description: string
  tags: string[]
  images: PlaceImage[]
}
