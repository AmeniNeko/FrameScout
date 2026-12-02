import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocations } from './useLocations'
import { useGeolocation } from './useGeolocation'
import { AppHeader } from '../components/layout/AppHeader'
import { PlaceDetail } from '../components/detail/PlaceDetail'
import { MapView } from '../components/map/MapView'
import { MapControls } from '../components/map/MapControls'
import { ZoomRounds } from '../components/map/ZoomRounds'
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, LOCATE_ZOOM } from '../components/map/mapConfig'
import type { FocusRequest, MapViewState, ViewRequest } from '../components/map/mapTypes'
import { Sidebar } from '../components/sidebar/Sidebar'
import type { CardViewMode } from '../components/sidebar/types'
import { buildBaiduDirectionUrl } from '../lib/navigation'
import { buildTagGroups } from '../lib/search/tagCategories'
import { filterLocations } from '../lib/search/filterLocations'

/** 尺寸断点（lg）是否命中：控制侧栏在桌面常驻与移动抽屉之间切换。 */
function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const handleChange = () => setIsDesktop(query.matches)
    query.addEventListener('change', handleChange)
    return () => {
      query.removeEventListener('change', handleChange)
    }
  }, [])
  return isDesktop
}

export function App() {
  const { status: locationsStatus, locations, warnings, error: locationsError } = useLocations()
  const isDesktop = useIsDesktop()
  const [mapState, setMapState] = useState<MapViewState>({ status: 'loading' })
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null)
  // 左侧栏默认收起（idea.md 模式二）：通过标题栏左上角按钮展开。
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTags, setActiveTags] = useState<ReadonlySet<string>>(() => new Set())
  // 标签筛选默认收起（点击漏斗按钮展开）。
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [viewMode, setViewMode] = useState<CardViewMode>('list')
  // 缩放档位（idea.md 第 7 条）：1 = 默认视野，App 保存当前级别供浮标与地图同步。
  const [zoomLevel, setZoomLevel] = useState(DEFAULT_MAP_ZOOM)
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const focusSeqRef = useRef(0)
  // 定位为可选能力：自动探测一次，拒绝授权或不可用时降级为默认视野，游客仍可只读浏览。
  const geolocation = useGeolocation({ auto: true })
  const [locateNoticeDismissed, setLocateNoticeDismissed] = useState(false)
  const [viewRequest, setViewRequest] = useState<ViewRequest | null>(null)
  const viewSeqRef = useRef(0)

  const selectedLocation =
    selectedLocationId === null ? null : (locations.find((location) => location.id === selectedLocationId) ?? null)
  const tagGroups = useMemo(() => buildTagGroups(locations), [locations])
  const filteredLocations = useMemo(
    () => filterLocations(locations, { query: searchQuery, activeTags }),
    [locations, searchQuery, activeTags],
  )
  const filtersActive = searchQuery.trim() !== '' || activeTags.size > 0

  const focusLocation = (locationId: string) => {
    focusSeqRef.current += 1
    setFocusRequest({ locationId, seq: focusSeqRef.current })
  }

  const handleSelectLocation = (locationId: string) => {
    setSelectedLocationId(locationId)
    setDetailOpen(true)
    focusLocation(locationId)
    // 移动端选择地点后收起侧栏，避免遮挡地图。
    if (!isDesktop) {
      setSidebarOpen(false)
    }
  }

  const handleCloseDetail = () => {
    if (isDesktop) {
      // 桌面：只折叠详情栏并保留选中，之后可再次展开查看同一地点。
      setDetailOpen(false)
    } else {
      setSelectedLocationId(null)
    }
  }

  const handleToggleSidebar = () => {
    setSidebarOpen((open) => !open)
  }

  const handleToggleDetail = () => {
    setDetailOpen((open) => !open)
  }

  const handleToggleTag = (tag: string) => {
    setActiveTags((previous) => {
      const next = new Set(previous)
      if (next.has(tag)) {
        next.delete(tag)
      } else {
        next.add(tag)
      }
      return next
    })
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setActiveTags(new Set())
  }

  const handleToggleFilters = () => {
    setFiltersOpen((open) => !open)
  }

  // 改变默认视野：定位跟随与「回到默认视野」共用同一个 ViewRequest 通道。
  const requestView = (center: { lat: number; lng: number }, zoom: number) => {
    viewSeqRef.current += 1
    setViewRequest({ lat: center.lat, lng: center.lng, zoom, seq: viewSeqRef.current })
  }

  const handleLocate = () => {
    geolocation.locate()
  }

  const handleResetView = () => {
    requestView(DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM)
    setZoomLevel(DEFAULT_MAP_ZOOM)
  }

  // 定位成功后把默认视野跟随到用户位置；定位失败（拒绝授权/不可用）时不改变视野，保持只读浏览。
  useEffect(() => {
    if (geolocation.status !== 'located' || !geolocation.position) {
      return
    }
    requestView(geolocation.position, LOCATE_ZOOM)
    setZoomLevel(LOCATE_ZOOM)
  }, [geolocation.status, geolocation.position])

  const selectedNavigationHref = selectedLocation ? buildBaiduDirectionUrl(selectedLocation) : null
  const locateNotice =
    geolocation.status === 'denied'
      ? '未获取定位授权：正在显示默认区域，可点右上角「我的位置」重试；未授权也可继续只读浏览全部地点。'
      : geolocation.status === 'unavailable'
        ? '当前环境无法定位：正在显示默认区域，可继续只读浏览全部地点。'
        : null

  const sidebar = (onClose?: () => void) => (
    <Sidebar
      locations={filteredLocations}
      visibleCount={filteredLocations.length}
      totalCount={locations.length}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      tagGroups={tagGroups}
      activeTags={activeTags}
      onToggleTag={handleToggleTag}
      onClearFilters={handleClearFilters}
      filtersActive={filtersActive}
      filtersOpen={filtersOpen}
      onToggleFilters={handleToggleFilters}
      viewMode={viewMode}
      onViewModeChange={setViewMode}
      selectedLocationId={selectedLocationId}
      onSelectLocation={handleSelectLocation}
      onClose={onClose}
    />
  )

  return (
    <div className="flex h-full flex-col">
      <AppHeader
        mapStatus={mapState.status}
        locationCount={locationsStatus === 'ready' ? locations.length : undefined}
        filteredCount={filtersActive ? filteredLocations.length : undefined}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={handleToggleSidebar}
        detailVisible={selectedLocation !== null}
        detailOpen={detailOpen}
        onToggleDetail={handleToggleDetail}
      />
      {locationsStatus === 'error' ? (
        <div role="alert" className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
          {locationsError}
        </div>
      ) : null}
      {locationsStatus === 'ready' && warnings.length > 0 ? (
        <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
          已跳过 {warnings.length} 条未通过校验的地点数据：{warnings.join('；')}
        </div>
      ) : null}
      {locateNotice && !locateNoticeDismissed ? (
        <div
          role="status"
          className="flex items-center justify-between gap-3 border-b border-cream-200 bg-cream-100 px-4 py-2 text-xs text-ink-600"
        >
          <span className="min-w-0">{locateNotice}</span>
          <button
            type="button"
            onClick={() => setLocateNoticeDismissed(true)}
            aria-label="关闭定位提示"
            className="shrink-0 rounded-md px-2 py-0.5 text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-700"
          >
            知道了
          </button>
        </div>
      ) : null}

      <main className="relative min-h-0 flex-1">
        <MapView
          className="absolute inset-2 sm:inset-3"
          locations={filteredLocations}
          selectedLocationId={selectedLocationId}
          onSelectLocation={handleSelectLocation}
          focusRequest={focusRequest}
          viewRequest={viewRequest}
          userLocation={geolocation.position}
          zoomLevel={zoomLevel}
          onZoomLevelChange={setZoomLevel}
          onMapReady={() => setMapState({ status: 'ready' })}
          onMapError={(error) => setMapState({ status: 'error', error })}
        />

        {/* 地图浮层控件：右上定位/回到默认视野，左下百度地图路线规划。 */}
        <MapControls
          onLocate={handleLocate}
          locating={geolocation.status === 'locating'}
          onResetView={handleResetView}
          navigationHref={selectedNavigationHref}
          offsetRightRem={isDesktop && detailOpen && selectedLocation ? 20.75 : 0.75}
          offsetLeftRem={isDesktop && sidebarOpen ? 19.5 : 0.75}
        />

        {/* 左侧缩放浮标：侧栏展开时右移让位，不影响地图尺寸。 */}
        <ZoomRounds
          zoom={zoomLevel}
          onChange={setZoomLevel}
          offsetLeftRem={sidebarOpen && isDesktop ? 19.5 : 0.75}
        />

        {/* 桌面端左侧栏：浮窗式覆盖在地图上；开关只滑动面板，不改变地图尺寸。 */}
        {isDesktop ? (
          <div
            aria-hidden={!sidebarOpen}
            inert={!sidebarOpen}
            className={`absolute bottom-2 left-2 top-2 z-20 w-72 overflow-hidden rounded-2xl border border-cream-300 bg-cream-50/95 shadow-xl backdrop-blur transition-transform duration-200 sm:bottom-3 sm:left-3 sm:top-3 ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-[112%]'
            }`}
          >
            {sidebar()}
          </div>
        ) : null}

        {/* 桌面端右侧详情：同样浮在地图上，可折叠且保留选中。 */}
        {isDesktop && selectedLocation ? (
          <aside
            aria-hidden={!detailOpen}
            inert={!detailOpen}
            className={`absolute bottom-2 right-2 top-2 z-20 flex w-80 flex-col overflow-hidden rounded-2xl border border-cream-300 bg-cream-50/95 shadow-xl backdrop-blur transition-transform duration-200 sm:bottom-3 sm:right-3 sm:top-3 ${
              detailOpen ? 'translate-x-0' : 'translate-x-[112%]'
            }`}
          >
            <PlaceDetail location={selectedLocation} onClose={handleCloseDetail} />
          </aside>
        ) : null}
      </main>

      {/* 移动端左侧栏：固定抽屉 + 遮罩，不改变地图布局。 */}
      {!isDesktop && sidebarOpen ? (
        <>
          <div
            className="fixed inset-0 z-30 bg-ink-900/30"
            aria-hidden="true"
            onClick={handleToggleSidebar}
          />
          <div className="fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] border-r border-cream-200 bg-cream-50 shadow-xl">
            {sidebar(() => setSidebarOpen(false))}
          </div>
        </>
      ) : null}

      {/* 移动端详情抽屉：选中后从底部展开，不永久遮挡地图。 */}
      {!isDesktop && selectedLocation && detailOpen ? (
        <div className="fixed inset-x-0 bottom-0 z-20 max-h-[60vh] overflow-y-auto rounded-t-2xl border-t border-cream-200 bg-cream-50 shadow-2xl">
          <PlaceDetail location={selectedLocation} onClose={handleCloseDetail} />
        </div>
      ) : null}
    </div>
  )
}
