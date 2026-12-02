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

const PI = Math.PI
const KRASOVSKY_A = 6378245.0
const KRASOVSKY_EE = 0.00669342162296594323

function outOfChina(lat: number, lng: number): boolean {
  return lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271
}

function transformLat(x: number, y: number): number {
  let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x))
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0
  ret += ((20.0 * Math.sin(y * PI) + 40.0 * Math.sin((y / 3.0) * PI)) * 2.0) / 3.0
  ret += ((160.0 * Math.sin((y / 12.0) * PI) + 320 * Math.sin((y * PI) / 30.0)) * 2.0) / 3.0
  return ret
}

function transformLng(x: number, y: number): number {
  let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x))
  ret += ((20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0) / 3.0
  ret += ((20.0 * Math.sin(x * PI) + 40.0 * Math.sin((x / 3.0) * PI)) * 2.0) / 3.0
  ret += ((150.0 * Math.sin((x / 12.0) * PI) + 300.0 * Math.sin((x / 30.0) * PI)) * 2.0) / 3.0
  return ret
}

/**
 * WGS-84（浏览器定位返回的坐标系）→ GCJ-02（高德地图坐标系）。
 *
 * 实现采用业界通用的公开偏移算法；境外坐标不做偏移，直接原样返回。
 * 说明：GCJ-02 从 WGS-84 转换是确定性的；反向还原存在理论误差，本项目的用户位置只需
 * 显示在地图上，因此只做正向转换。
 */
export function wgs84ToGcj02(point: LatLng): LatLng {
  const { lat, lng } = point
  if (outOfChina(lat, lng)) {
    return { lat, lng }
  }
  let dLat = transformLat(lng - 105.0, lat - 35.0)
  let dLng = transformLng(lng - 105.0, lat - 35.0)
  const radLat = (lat / 180.0) * PI
  let magic = Math.sin(radLat)
  magic = 1 - KRASOVSKY_EE * magic * magic
  const sqrtMagic = Math.sqrt(magic)
  dLat = (dLat * 180.0) / (((KRASOVSKY_A * (1 - KRASOVSKY_EE)) / (magic * sqrtMagic)) * PI)
  dLng = (dLng * 180.0) / ((KRASOVSKY_A / sqrtMagic) * Math.cos(radLat) * PI)
  return { lat: lat + dLat, lng: lng + dLng }
}
