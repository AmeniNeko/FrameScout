import { useEffect, useRef, useState } from 'react'
import type { AMapMapInstance } from '../../lib/amap/amapTypes'
import { AMapLoadError, loadAMap } from '../../lib/amap/loadAMap'
import { toAMapPosition } from '../../lib/geo'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, resolveMapStyle } from './mapConfig'
import type { MapErrorCode, MapViewError, MapViewProps, MapViewState } from './mapTypes'

function normalizeMapError(error: unknown): MapViewError {
  if (error instanceof AMapLoadError) {
    return { code: error.code, message: error.message }
  }
  return { code: 'MAP_INIT_FAILED', message: '地图初始化失败，请刷新页面后重试' }
}

function hintFor(code: MapErrorCode): string {
  switch (code) {
    case 'MISSING_AMAP_KEY':
      return '请复制 .env.example 为 .env.local，填入高德 Web 端 Key 与安全密钥后重启开发服务器。'
    case 'AMAP_LOAD_FAILED':
      return '请检查网络连接，以及 Key 是否属于 Web 端（JS API）类型。'
    case 'MAP_INIT_FAILED':
      return '请刷新页面重试；若仍然失败，请检查浏览器控制台中的错误信息。'
  }
}

export function MapView({ className, onReady, onError }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [state, setState] = useState<MapViewState>({ status: 'loading' })

  // 用 ref 保存最新回调，保证地图生命周期不受父组件重渲染影响。
  const onReadyRef = useRef(onReady)
  const onErrorRef = useRef(onError)
  onReadyRef.current = onReady
  onErrorRef.current = onError

  useEffect(() => {
    let disposed = false
    let map: AMapMapInstance | null = null
    let resizeObserver: ResizeObserver | null = null
    const container = containerRef.current
    if (!container) {
      return
    }

    void (async () => {
      try {
        const AMap = await loadAMap()
        if (disposed) {
          return
        }

        // 官方类型未声明 resize()，这里通过 AMapMapInstance 断言补齐。
        const mapOptions: AMap.MapOptions = {
          zoom: DEFAULT_MAP_ZOOM,
          center: toAMapPosition(DEFAULT_MAP_CENTER),
        }
        const mapStyle = resolveMapStyle(import.meta.env)
        if (mapStyle) {
          mapOptions.mapStyle = mapStyle
        }
        map = new AMap.Map(container, mapOptions) as AMapMapInstance

        map.on('complete', () => {
          if (disposed || !map) {
            return
          }
          setState({ status: 'ready' })
          onReadyRef.current?.(map)
        })

        // 容器尺寸变化（窗口缩放、布局变化）时同步地图大小。
        resizeObserver = new ResizeObserver(() => map?.resize())
        resizeObserver.observe(container)
      } catch (error) {
        if (disposed) {
          return
        }
        const mapError = normalizeMapError(error)
        setState({ status: 'error', error: mapError })
        onErrorRef.current?.(mapError)
      }
    })()

    return () => {
      disposed = true
      resizeObserver?.disconnect()
      map?.destroy()
      map = null
    }
  }, [])

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
        {/* 注意：高德会复用该容器并附加 .amap-container 样式（position: relative），
            因此容器必须是占据正常文档流且高度确定，不能用 absolute inset-0。 */}
        <div ref={containerRef} className="h-full w-full" aria-label="武汉取景地点地图" />
        {state.status !== 'ready' ? (
          <div
            role={state.status === 'error' ? 'alert' : 'status'}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white/85 px-6 text-center backdrop-blur-sm"
          >
            <p className="text-sm font-medium text-slate-700">
              {state.status === 'loading' ? '地图加载中…' : state.error.message}
            </p>
            <p className="max-w-md text-xs text-slate-500">
              {state.status === 'loading'
                ? '首次加载需要通过互联网获取高德地图 SDK'
                : hintFor(state.error.code)}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
