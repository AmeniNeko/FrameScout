import { useCallback, useEffect, useRef, useState } from 'react'
import type { UserLocation } from '../components/map/mapTypes'
import { wgs84ToGcj02 } from '../lib/geo'

export type GeolocationStatus = 'idle' | 'locating' | 'located' | 'denied' | 'unavailable'

/**
 * 浏览器定位（可选能力，idea.md 通用化要求）。
 *
 * 设计要点：
 * - 只在挂载后自动探测一次；请求定位不等于阻塞浏览，地图与地点数据始终可用；
 * - 用户拒绝授权或浏览器不支持时降级为「默认视野」，游客只读浏览不受影响；
 * - 浏览器 Geolocation 返回 WGS-84，这里统一转换为 GCJ-02 再交给地图（与 locations.json 一致）。
 */
export function useGeolocation(options: { auto?: boolean } = {}) {
  const { auto = true } = options
  const [status, setStatus] = useState<GeolocationStatus>('idle')
  const [position, setPosition] = useState<UserLocation | null>(null)
  const requestedRef = useRef(false)
  const mountedRef = useRef(true)

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('unavailable')
      return
    }
    setStatus('locating')
    navigator.geolocation.getCurrentPosition(
      (result) => {
        if (!mountedRef.current) {
          return
        }
        const { latitude, longitude, accuracy } = result.coords
        const point = wgs84ToGcj02({ lat: latitude, lng: longitude })
        setPosition({
          lat: point.lat,
          lng: point.lng,
          accuracy: Number.isFinite(accuracy) ? accuracy : null,
        })
        setStatus('located')
      },
      (error) => {
        if (!mountedRef.current) {
          return
        }
        // 1 = PERMISSION_DENIED；其余（不可用/超时）统一按降级处理。
        setStatus(error.code === 1 ? 'denied' : 'unavailable')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // 自动探测一次：仅一次，避免反复弹出定位授权。
  useEffect(() => {
    if (!auto || requestedRef.current) {
      return
    }
    requestedRef.current = true
    locate()
  }, [auto, locate])

  return { status, position, locate }
}
