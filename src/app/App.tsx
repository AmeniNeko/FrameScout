import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocations } from './useLocations'
import { AppHeader } from '../components/layout/AppHeader'
import { PlaceDetail } from '../components/detail/PlaceDetail'
import { MapView } from '../components/map/MapView'
import type { FocusRequest, MapViewState } from '../components/map/mapTypes'
import { Sidebar } from '../components/sidebar/Sidebar'
import type { CardViewMode } from '../components/sidebar/types'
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
  const [viewMode, setViewMode] = useState<CardViewMode>('list')
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const focusSeqRef = useRef(0)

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

      <main className="flex min-h-0 flex-1 gap-3 p-3 sm:p-4">
        {/* 桌面端左侧栏：可折叠，收起后宽度归零但组件保持挂载（保留滚动位置）。 */}
        {isDesktop ? (
          <div
            aria-hidden={!sidebarOpen}
            inert={!sidebarOpen}
            className={`shrink-0 overflow-hidden transition-[width] duration-200 ${
              sidebarOpen ? 'w-64' : 'w-0'
            }`}
          >
            <div className="h-full w-64 overflow-hidden rounded-xl border border-slate-200 bg-white">
              {sidebar()}
            </div>
          </div>
        ) : null}

        <div className="min-w-0 flex-1">
          <MapView
            className="h-full"
            locations={filteredLocations}
            selectedLocationId={selectedLocationId}
            onSelectLocation={handleSelectLocation}
            focusRequest={focusRequest}
            userLocation={null}
            onMapReady={() => setMapState({ status: 'ready' })}
            onMapError={(error) => setMapState({ status: 'error', error })}
          />
        </div>

        {/* 桌面端右侧详情栏：存在选中地点时显示，可手动折叠（保留选中）。 */}
        {selectedLocation && detailOpen ? (
          <aside className="hidden w-72 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white lg:flex lg:flex-col xl:w-80">
            <PlaceDetail location={selectedLocation} onClose={handleCloseDetail} />
          </aside>
        ) : null}
      </main>

      {/* 移动端左侧栏：固定抽屉 + 遮罩，不改变地图布局。 */}
      {!isDesktop && sidebarOpen ? (
        <>
          <div
            className="fixed inset-0 z-30 bg-slate-900/30"
            aria-hidden="true"
            onClick={handleToggleSidebar}
          />
          <div className="fixed inset-y-0 left-0 z-40 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
            {sidebar(() => setSidebarOpen(false))}
          </div>
        </>
      ) : null}

      {/* 移动端详情抽屉：选中后从底部展开，不永久遮挡地图。 */}
      {!isDesktop && selectedLocation && detailOpen ? (
        <div className="fixed inset-x-0 bottom-0 z-20 max-h-[60vh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl">
          <PlaceDetail location={selectedLocation} onClose={handleCloseDetail} />
        </div>
      ) : null}
    </div>
  )
}
