import { useEffect, useState } from 'react'
import { parseLocations } from '../lib/data/parseLocations'
import type { Location } from '../types/location'

export type LocationsStatus = 'loading' | 'ready' | 'error'

export interface UseLocationsResult {
  status: LocationsStatus
  locations: Location[]
  warnings: string[]
  error: string | null
}

const INITIAL_RESULT: UseLocationsResult = {
  status: 'loading',
  locations: [],
  warnings: [],
  error: null,
}

/**
 * 地点数据 Repository（说明书 §6 / 阶段 2 任务 3）。
 *
 * 通过 fetch 读取 `public/data/locations.json`，运行时校验后返回；
 * 组件层只消费解析结果，不直接解析 JSON。
 */
export function useLocations(): UseLocationsResult {
  const [result, setResult] = useState<UseLocationsResult>(INITIAL_RESULT)

  useEffect(() => {
    let cancelled = false

    void (async () => {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/locations.json`)
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const raw: unknown = await response.json()
        if (cancelled) {
          return
        }
        const { locations, warnings } = parseLocations(raw)
        setResult({ status: 'ready', locations, warnings, error: null })
      } catch {
        if (cancelled) {
          return
        }
        setResult({
          status: 'error',
          locations: [],
          warnings: [],
          error: '地点数据加载失败，请刷新页面后重试。',
        })
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return result
}
