import type { MapViewStatus } from '../map/mapTypes'

const STATUS_META: Record<MapViewStatus, { label: string; dotClass: string }> = {
  loading: { label: '地图加载中', dotClass: 'bg-amber-400' },
  ready: { label: '地图就绪', dotClass: 'bg-emerald-500' },
  error: { label: '地图未就绪', dotClass: 'bg-rose-500' },
}

interface AppHeaderProps {
  mapStatus?: MapViewStatus
  /** 已加载并通过校验的地点总数；未加载完成时不显示。 */
  locationCount?: number
  /** 当前筛选后可见数量；与总数不同时以「可见 / 总数」展示。 */
  filteredCount?: number
  sidebarOpen: boolean
  onToggleSidebar: () => void
  /** 是否存在选中地点：存在时才显示详情面板开关。 */
  detailVisible: boolean
  detailOpen: boolean
  onToggleDetail: () => void
}

export function AppHeader({
  mapStatus,
  locationCount,
  filteredCount,
  sidebarOpen,
  onToggleSidebar,
  detailVisible,
  detailOpen,
  onToggleDetail,
}: AppHeaderProps) {
  const status = STATUS_META[mapStatus ?? 'loading']
  const countLabel =
    locationCount === undefined
      ? status.label
      : filteredCount === undefined || filteredCount === locationCount
        ? `${status.label} · ${locationCount} 个地点`
        : `${status.label} · ${filteredCount}/${locationCount} 个地点`

  return (
    <header className="shrink-0 border-b border-cream-200 bg-cream-50/95 px-3 py-2.5 shadow-sm backdrop-blur sm:px-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={sidebarOpen ? '收起地点侧栏' : '展开地点侧栏'}
            aria-expanded={sidebarOpen}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              sidebarOpen
                ? 'border-emerald-300 bg-emerald-50 text-emerald-600'
                : 'border-cream-200 bg-cream-100/70 text-ink-500 hover:bg-cream-100 hover:text-ink-700'
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M9 4v16" strokeLinecap="round" />
            </svg>
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-ink-900 sm:text-lg">武汉外景取景参考地图</h1>
            <p className="hidden truncate text-xs text-ink-500 sm:block">整理与浏览武汉的取景地点、参考图片与现场说明</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {detailVisible ? (
            <button
              type="button"
              onClick={onToggleDetail}
              aria-label={detailOpen ? '收起详情面板' : '展开详情面板'}
              aria-expanded={detailOpen}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                detailOpen
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-600'
                  : 'border-cream-200 bg-cream-100/70 text-ink-500 hover:bg-cream-100 hover:text-ink-700'
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M15 4v16" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
          <span className="flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-100 px-2.5 py-1 text-xs text-ink-700">
            <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} aria-hidden="true" />
            {countLabel}
          </span>
        </div>
      </div>
    </header>
  )
}
