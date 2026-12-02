import { useState } from 'react'
import { useLocations } from './useLocations'
import { AppHeader } from '../components/layout/AppHeader'
import { PlaceDetail } from '../components/detail/PlaceDetail'
import { MapView } from '../components/map/MapView'
import type { MapViewState } from '../components/map/mapTypes'

export function App() {
  const { status: locationsStatus, locations, warnings, error: locationsError } = useLocations()
  const [mapState, setMapState] = useState<MapViewState>({ status: 'loading' })
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null)

  const selectedLocation =
    selectedLocationId === null ? null : (locations.find((location) => location.id === selectedLocationId) ?? null)

  const handleCloseDetail = () => {
    setSelectedLocationId(null)
  }

  return (
    <div className="flex h-full flex-col">
      <AppHeader
        mapStatus={mapState.status}
        locationCount={locationsStatus === 'ready' ? locations.length : undefined}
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
      <main className="flex min-h-0 flex-1 gap-4 p-4">
        <div className="min-w-0 flex-1">
          <MapView
            className="h-full"
            locations={locations}
            selectedLocationId={selectedLocationId}
            onSelectLocation={setSelectedLocationId}
            onMapReady={() => setMapState({ status: 'ready' })}
            onMapError={(error) => setMapState({ status: 'error', error })}
          />
        </div>
        {/* 桌面端：地图 + 侧边详情栏；未选中地点时显示引导。 */}
        <aside className="hidden w-96 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white md:block">
          <PlaceDetail location={selectedLocation} onClose={handleCloseDetail} />
        </aside>
        {/* 移动端：选中地点后从底部展开详情抽屉，不永久遮挡地图。 */}
        {selectedLocation ? (
          <div className="fixed inset-x-0 bottom-0 z-20 max-h-[60vh] overflow-y-auto rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl md:hidden">
            <PlaceDetail location={selectedLocation} onClose={handleCloseDetail} />
          </div>
        ) : null}
      </main>
    </div>
  )
}
