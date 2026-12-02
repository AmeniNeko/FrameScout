import { useCallback, useEffect, useRef, useState } from 'react'
import type { AMapMapInstance } from '../../lib/amap/amapTypes'
import { AMapLoadError, loadAMap } from '../../lib/amap/loadAMap'
import { toAMapPosition } from '../../lib/geo'
import type { Location } from '../../types/location'
import { createMarkerContent, createUserLocationContent } from './markerContent'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, FOCUS_ZOOM, resolveMapStyle } from './mapConfig'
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

/** 同步标记集合：新增缺失标记、移除已删除地点的标记、更新选中样式。 */
function syncMarkerSet(
  map: AMapMapInstance,
  markers: Map<string, AMap.Marker>,
  locations: Location[],
  selectedId: string | null,
  onSelect: (locationId: string) => void,
  onHover: (locationId: string) => void,
  onHoverEnd: () => void,
): void {
  const nextIds = new Set(locations.map((location) => location.id))
  for (const [id, marker] of markers) {
    if (!nextIds.has(id)) {
      marker.setMap(null)
      markers.delete(id)
    }
  }

  for (const location of locations) {
    if (markers.has(location.id)) {
      continue
    }
    const marker = new AMap.Marker({
      position: toAMapPosition(location.coordinates),
      anchor: 'center',
      title: location.name,
      cursor: 'pointer',
      content: createMarkerContent(location, location.id === selectedId),
      zIndex: location.id === selectedId ? 130 : 120,
    })
    marker.on('click', () => {
      onSelect(location.id)
    })
    // 鼠标悬停：在地图上方浮现该地点的预览框（不移动地图）。
    marker.on('mouseover', () => {
      onHover(location.id)
    })
    marker.on('mouseout', () => {
      onHoverEnd()
    })
    marker.setMap(map)
    markers.set(location.id, marker)
  }

  applyMarkerStyles(markers, locations, selectedId)
}

/** 更新标记选中态：只改内容与层级，不重建标记、不移动地图。 */
function applyMarkerStyles(
  markers: Map<string, AMap.Marker>,
  locations: Location[],
  selectedId: string | null,
): void {
  for (const location of locations) {
    const marker = markers.get(location.id)
    if (!marker) {
      continue
    }
    marker.setContent(createMarkerContent(location, location.id === selectedId))
    marker.setzIndex(location.id === selectedId ? 130 : 120)
  }
}

/** 按全部标记调整视野；标记为空时保持当前视野。 */
function fitMapToMarkers(map: AMapMapInstance, markers: Map<string, AMap.Marker>): void {
  if (markers.size === 0) {
    return
  }
  map.setFitView([...markers.values()], true, [80, 80, 80, 80])
}

interface HoverPreview {
  id: string
  x: number
  y: number
}

export function MapView({
  className,
  locations,
  selectedLocationId,
  onSelectLocation,
  focusRequest = null,
  viewRequest = null,
  userLocation = null,
  zoomLevel,
  onZoomLevelChange,
  onMapReady,
  onMapError,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<AMapMapInstance | null>(null)
  const markersRef = useRef<Map<string, AMap.Marker>>(new Map())
  const userMarkerRef = useRef<AMap.Marker | null>(null)
  const [state, setState] = useState<MapViewState>({ status: 'loading' })
  const [hover, setHover] = useState<HoverPreview | null>(null)
  const hoveredIdRef = useRef<string | null>(null)

  // 用 ref 保存最新 props/状态，保证地图生命周期 effect 只执行一次，
  // 同时让标记更新逻辑始终能读到最新数据。
  const stateRef = useRef<MapViewState>(state)
  stateRef.current = state
  const locationsRef = useRef(locations)
  locationsRef.current = locations
  const selectedIdRef = useRef(selectedLocationId)
  selectedIdRef.current = selectedLocationId
  const onSelectRef = useRef(onSelectLocation)
  onSelectRef.current = onSelectLocation
  const onMapReadyRef = useRef(onMapReady)
  onMapReadyRef.current = onMapReady
  const onMapErrorRef = useRef(onMapError)
  onMapErrorRef.current = onMapError
  const onZoomLevelChangeRef = useRef(onZoomLevelChange)
  onZoomLevelChangeRef.current = onZoomLevelChange

  const clearHover = useCallback(() => {
    hoveredIdRef.current = null
    setHover(null)
  }, [])

  const handleMarkerHover = useCallback((locationId: string) => {
    const map = mapRef.current
    const marker = markersRef.current.get(locationId)
    const position = marker?.getPosition()
    if (!map || !position) {
      return
    }
    hoveredIdRef.current = locationId
    const pixel = map.lngLatToContainer(position)
    setHover({ id: locationId, x: pixel.x, y: pixel.y })
  }, [])

  // 地点数据变化：只同步标记（说明书 §3.4），不重建地图；
  // 未选中地点时才按全部标记调整视野，避免覆盖用户当前视野。
  useEffect(() => {
    const map = mapRef.current
    if (!map || stateRef.current.status !== 'ready') {
      return
    }
    syncMarkerSet(
      map,
      markersRef.current,
      locationsRef.current,
      selectedIdRef.current,
      onSelectRef.current,
      handleMarkerHover,
      clearHover,
    )
    if (hoveredIdRef.current && !markersRef.current.has(hoveredIdRef.current)) {
      clearHover()
    }
    if (selectedIdRef.current === null) {
      fitMapToMarkers(map, markersRef.current)
    }
  }, [locations, handleMarkerHover, clearHover])

  // 侧栏卡片/标记触发的聚焦：把地图移到目标地点并放大到 FOCUS_ZOOM。
  // 等一帧确保标记与地图状态已就绪，再执行动画，避免竞态。
  useEffect(() => {
    const map = mapRef.current
    if (!map || stateRef.current.status !== 'ready' || !focusRequest) {
      return
    }
    const target = locationsRef.current.find((location) => location.id === focusRequest.locationId)
    if (!target) {
      return
    }
    let frame = 0
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const zoom = Math.max(map.getZoom(), FOCUS_ZOOM)
        map.setZoomAndCenter(zoom, toAMapPosition(target.coordinates), false, 300)
      })
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [focusRequest])

  // 改变默认视野（定位跟随 / 回到默认视野）：平移到目标中心并设置缩放。
  // 与聚焦一样等两帧，避免与地图初始化、标记同步发生竞态。
  useEffect(() => {
    const map = mapRef.current
    if (!map || stateRef.current.status !== 'ready' || !viewRequest) {
      return
    }
    let frame = 0
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        map.setZoomAndCenter(viewRequest.zoom, toAMapPosition({ lat: viewRequest.lat, lng: viewRequest.lng }), false, 400)
      })
    })
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [viewRequest])

  // 用户定位点：数据变化时同步标记位置，不重建地图。
  useEffect(() => {
    const map = mapRef.current
    if (!map || stateRef.current.status !== 'ready') {
      return
    }
    if (!userLocation) {
      userMarkerRef.current?.setMap(null)
      userMarkerRef.current = null
      return
    }
    if (!userMarkerRef.current) {
      userMarkerRef.current = new AMap.Marker({
        position: toAMapPosition(userLocation),
        anchor: 'center',
        content: createUserLocationContent(),
        zIndex: 200,
      })
      userMarkerRef.current.setMap(map)
    } else {
      userMarkerRef.current.setPosition(toAMapPosition(userLocation))
    }
  }, [userLocation])

  // 选中状态变化：只更新标记样式，不移动地图。
  useEffect(() => {
    if (stateRef.current.status !== 'ready') {
      return
    }
    applyMarkerStyles(markersRef.current, locationsRef.current, selectedLocationId)
  }, [selectedLocationId])

  // 缩放档位变化：设置地图缩放（地图自身的 zoomchange 由创建 effect 回传，形成闭环）。
  // 仅当外部档位与地图当前级别差异明显（≈一档以上）时才主动 setZoom，
  // 避免把 setZoomAndCenter 动画过程中的中间值反写回 setZoom 造成来回拉扯。
  useEffect(() => {
    const map = mapRef.current
    if (!map || stateRef.current.status !== 'ready' || typeof zoomLevel !== 'number') {
      return
    }
    if (Math.abs(map.getZoom() - zoomLevel) < 0.9) {
      return
    }
    map.setZoom(zoomLevel)
  }, [zoomLevel])

  useEffect(() => {
    let disposed = false
    let map: AMapMapInstance | null = null
    let resizeObserver: ResizeObserver | null = null
    const container = containerRef.current
    if (!container) {
      return
    }

    // 地图平移/缩放时，让悬停预览框跟随标记位置（预览锚定在标记上）。
    const syncHoverPosition = () => {
      const hoveredId = hoveredIdRef.current
      const currentMap = mapRef.current
      const marker = hoveredId ? markersRef.current.get(hoveredId) : null
      const position = marker?.getPosition()
      if (!hoveredId || !currentMap || !position) {
        return
      }
      const pixel = currentMap.lngLatToContainer(position)
      setHover({ id: hoveredId, x: pixel.x, y: pixel.y })
    }

    // 缩放变化时回传当前级别（档位浮标高亮同步；容器 dataset 便于调试与验证）。
    const handleZoomChange = () => {
      const currentMap = mapRef.current
      if (!currentMap) {
        return
      }
      onZoomLevelChangeRef.current?.(currentMap.getZoom())
      container.dataset.zoom = String(currentMap.getZoom())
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
        mapRef.current = map

        map.on('complete', () => {
          if (disposed || !map) {
            return
          }
          setState({ status: 'ready' })
          syncMarkerSet(
            map,
            markersRef.current,
            locationsRef.current,
            selectedIdRef.current,
            onSelectRef.current,
            handleMarkerHover,
            clearHover,
          )
          fitMapToMarkers(map, markersRef.current)
          onMapReadyRef.current?.()
        })

        map.on('mapmove', syncHoverPosition)
        map.on('zoomchange', syncHoverPosition)
        map.on('zoomchange', handleZoomChange)

        // 容器尺寸变化（窗口缩放、布局变化）时同步地图大小。
        resizeObserver = new ResizeObserver(() => map?.resize())
        resizeObserver.observe(container)
      } catch (error) {
        if (disposed) {
          return
        }
        const mapError = normalizeMapError(error)
        setState({ status: 'error', error: mapError })
        onMapErrorRef.current?.(mapError)
      }
    })()

    return () => {
      disposed = true
      resizeObserver?.disconnect()
      map?.off('mapmove', syncHoverPosition)
      map?.off('zoomchange', syncHoverPosition)
      map?.off('zoomchange', handleZoomChange)
      for (const marker of markersRef.current.values()) {
        marker.setMap(null)
      }
      markersRef.current.clear()
      userMarkerRef.current?.setMap(null)
      userMarkerRef.current = null
      map?.destroy()
      map = null
      mapRef.current = null
    }
  }, [handleMarkerHover, clearHover])

  const hoveredLocation = hover === null ? null : (locations.find((location) => location.id === hover.id) ?? null)

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden rounded-xl border border-cream-300 bg-cream-100">
        {/* 注意：高德会复用该容器并附加 .amap-container 样式（position: relative），
            因此容器必须是占据正常文档流且高度确定，不能用 absolute inset-0。 */}
        <div ref={containerRef} className="h-full w-full" aria-label="取景地点地图" />
        {state.status !== 'ready' ? (
          <div
            role={state.status === 'error' ? 'alert' : 'status'}
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-cream-50/85 px-6 text-center backdrop-blur-sm"
          >
            <p className="text-sm font-medium text-ink-700">
              {state.status === 'loading' ? '地图加载中…' : state.error.message}
            </p>
            <p className="max-w-md text-xs text-ink-500">
              {state.status === 'loading'
                ? '首次加载需要通过互联网获取高德地图 SDK'
                : hintFor(state.error.code)}
            </p>
          </div>
        ) : null}
        {state.status === 'ready' && locations.length === 0 ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center">
            <p className="rounded-full bg-[#fffdf8]/90 px-3 py-1.5 text-xs text-ink-500 shadow-sm">
              暂无地点数据：调整筛选条件，或检查 public/data/locations.json
            </p>
          </div>
        ) : null}
        {hover && hoveredLocation ? (
          <div
            data-hover-preview={hover.id}
            className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full pb-2.5"
            style={{ left: hover.x, top: hover.y }}
          >
            <div className="w-60 rounded-xl border border-cream-300 bg-[#fffdf8] p-2.5 text-left shadow-lg">
              <div className="flex items-start gap-2">
                {hoveredLocation.images[0] ? (
                  <img
                    src={hoveredLocation.images[0].src}
                    alt=""
                    loading="lazy"
                    className="h-11 w-11 shrink-0 rounded-md object-cover"
                  />
                ) : (
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-cream-200 text-base font-semibold text-ink-400"
                    aria-hidden="true"
                  >
                    {hoveredLocation.name.slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-900">{hoveredLocation.name}</p>
                  {hoveredLocation.tags.length > 0 ? (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {hoveredLocation.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] text-emerald-700">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
              <p className="mt-1.5 text-[10px] text-ink-400">点击标记或卡片查看详情</p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
