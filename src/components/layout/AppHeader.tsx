import type { MapViewStatus } from '../map/mapTypes'

const STATUS_META: Record<MapViewStatus, { label: string; dotClass: string }> = {
  loading: { label: '地图加载中', dotClass: 'bg-amber-400' },
  ready: { label: '地图就绪', dotClass: 'bg-emerald-500' },
  error: { label: '地图未就绪', dotClass: 'bg-rose-500' },
}

interface AppHeaderProps {
  mapStatus?: MapViewStatus
  /** 已加载并通过校验的地点数量；未加载完成时不显示。 */
  locationCount?: number
}

export function AppHeader({ mapStatus, locationCount }: AppHeaderProps) {
  const status = STATUS_META[mapStatus ?? 'loading']
  const label = locationCount === undefined ? status.label : `${status.label} · ${locationCount} 个地点`

  return (
    <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">武汉外景取景参考地图</h1>
          <p className="mt-0.5 text-sm text-slate-600">整理与浏览武汉的取景地点、参考图片与现场说明</p>
        </div>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600">
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} aria-hidden="true" />
          {label}
        </span>
      </div>
    </header>
  )
}
