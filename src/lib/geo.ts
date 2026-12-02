/**
 * 地理坐标工具。
 *
 * 项目内部统一使用 GCJ-02 坐标的 { lat, lng } 对象（与 locations.json 一致），
 * 仅在高德地图 API 边界处转换为 [lng, lat] 数组。
 */
export interface LatLng {
  lat: number
  lng: number
}

/** 转为高德 API 使用的 [经度, 纬度] 数组。 */
export function toAMapPosition(point: LatLng): [number, number] {
  return [point.lng, point.lat]
}
