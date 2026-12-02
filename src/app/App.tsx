import { useState } from 'react'
import { useLocations } from './useLocations'
import { AppHeader } from '../components/layout/AppHeader'
import { MapView } from '../components/map/MapView'
import type { MapViewState } from '../components/map/mapTypes'

export function App() {
  const { status: locationsStatus, locations, warnings, error: locationsError } = useLocations()
  const [mapState, setMapState] = useState<MapViewState>({ status: 'loading' })
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null)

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
      <main className="min-h-0 flex-1 p-4">
        <MapView
          className="h-full"
          locations={locations}
          selectedLocationId={selectedLocationId}
          onSelectLocation={setSelectedLocationId}
          onMapReady={() => setMapState({ status: 'ready' })}
          onMapError={(error) => setMapState({ status: 'error', error })}
        />
      </main>
    </div>
  )
}
