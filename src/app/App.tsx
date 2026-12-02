import { useState } from 'react'
import { AppHeader } from '../components/layout/AppHeader'
import { MapView } from '../components/map/MapView'
import type { MapViewState } from '../components/map/mapTypes'

export function App() {
  const [mapState, setMapState] = useState<MapViewState>({ status: 'loading' })

  return (
    <div className="flex h-full flex-col">
      <AppHeader mapStatus={mapState.status} />
      <main className="min-h-0 flex-1 p-4">
        <MapView
          className="h-full"
          onReady={() => setMapState({ status: 'ready' })}
          onError={(error) => setMapState({ status: 'error', error })}
        />
      </main>
    </div>
  )
}
