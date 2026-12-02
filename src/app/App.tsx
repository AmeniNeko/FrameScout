import { AppHeader } from '../components/layout/AppHeader'

export function App() {
  return (
    <div className="flex h-full flex-col">
      <AppHeader />
      <main className="min-h-0 flex-1 p-4">
        <div className="flex h-full min-h-[320px] items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white text-sm text-slate-500">
          地图区域（阶段 1 接入高德地图）
        </div>
      </main>
    </div>
  )
}
