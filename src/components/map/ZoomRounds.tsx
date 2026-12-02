import { roundForZoom, ZOOM_ROUNDS, zoomForRound } from './mapConfig'

interface ZoomRoundsProps {
  /** 当前地图缩放级别（App 受控）。 */
  zoom: number
  /** 点击档位后由 App 更新缩放级别。 */
  onChange: (zoom: number) => void
  /** 左侧偏移（rem）：侧栏展开时让出位置，避免被浮窗覆盖。 */
  offsetLeftRem: number
}

/**
 * 左侧竖向缩放浮标（idea.md 第 7 条）。
 *
 * 1 = 默认视野，之后每档放大一级；高亮由当前缩放级别反推（滚轮缩放也能同步）。
 */
export function ZoomRounds({ zoom, onChange, offsetLeftRem }: ZoomRoundsProps) {
  const activeRound = roundForZoom(zoom)

  return (
    <div
      data-zoom-rounds
      aria-label="地图缩放档位"
      role="group"
      className="absolute top-1/2 z-10 flex -translate-y-1/2 flex-col items-center gap-0.5 rounded-full border border-cream-300 bg-cream-50/95 p-1 shadow-lg backdrop-blur transition-[left] duration-200"
      style={{ left: `${offsetLeftRem}rem` }}
    >
      {Array.from({ length: ZOOM_ROUNDS }, (_, index) => index + 1).map((round) => {
        const active = round === activeRound
        return (
          <button
            key={round}
            type="button"
            title={`缩放到第 ${round} 档`}
            aria-label={`缩放到第 ${round} 档`}
            aria-pressed={active}
            onClick={() => onChange(zoomForRound(round))}
            className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-medium transition-colors ${
              active ? 'bg-emerald-500 text-white shadow-sm' : 'text-ink-500 hover:bg-cream-200'
            }`}
          >
            {round}
          </button>
        )
      })}
    </div>
  )
}
