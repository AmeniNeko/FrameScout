interface MapControlsProps {
  /** 触发定位（浏览器定位为可选能力，失败时降级为默认视野）。 */
  onLocate: () => void
  locating: boolean
  /** 回到默认视野（未授权定位时的回退中心）。 */
  onResetView: () => void
  /** 已选中地点时的百度地图路线规划外链；未选中为 null。 */
  navigationHref: string | null
  /** 需与详情面板联动的右偏移（rem），面板展开时按钮让位。 */
  offsetRightRem?: number
  /** 需与左侧栏联动的左偏移（rem）。 */
  offsetLeftRem?: number
}

const BUTTON_CLASS =
  'flex h-9 w-9 items-center justify-center rounded-lg border border-cream-300 bg-cream-50/95 text-ink-600 shadow-md backdrop-blur transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50'

/** 地图浮层控件：右上「我的位置 / 回到默认视野」，左下「路线规划」。 */
export function MapControls({
  onLocate,
  locating,
  onResetView,
  navigationHref,
  offsetRightRem = 0.75,
  offsetLeftRem = 0.75,
}: MapControlsProps) {
  return (
    <>
      <div
        data-map-controls="view"
        className="absolute top-3 z-20 flex flex-col gap-2 transition-[right] duration-200"
        style={{ right: `${offsetRightRem}rem` }}
      >
        <button
          type="button"
          onClick={onLocate}
          aria-label={locating ? '正在定位' : '定位我的位置'}
          aria-busy={locating}
          title="定位我的位置"
          disabled={locating}
          className={BUTTON_CLASS}
        >
          {locating ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"
            />
          ) : (
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="3.2" />
              <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" strokeLinecap="round" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onClick={onResetView}
          aria-label="回到默认视野"
          title="回到默认视野"
          className={BUTTON_CLASS}
        >
          <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 3 3.5 20l8.5-4 8.5 4z" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* 左下角路线规划：桌面端；移动端在详情面板内提供同类外链。 */}
      <div
        data-map-controls="navigation"
        className="absolute bottom-3 z-20 hidden transition-[left] duration-200 md:block"
        style={{ left: `${offsetLeftRem}rem` }}
      >
        {navigationHref ? (
          <a
            href={navigationHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="用百度地图规划到该地点的路线"
            className="flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-50/95 px-3 py-1.5 text-xs font-medium text-ink-700 shadow-md backdrop-blur transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="6" cy="18" r="2.2" />
              <circle cx="18" cy="6" r="2.2" />
              <path d="M7.8 17.2 16.2 8.8" strokeLinecap="round" />
            </svg>
            路线规划
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-label="路线规划（需先选择地点）"
            title="先在地图上选择地点"
            className="flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-50/95 px-3 py-1.5 text-xs font-medium text-ink-400 opacity-70 shadow-md backdrop-blur"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="6" cy="18" r="2.2" />
              <circle cx="18" cy="6" r="2.2" />
              <path d="M7.8 17.2 16.2 8.8" strokeLinecap="round" />
            </svg>
            路线规划
          </button>
        )}
      </div>
    </>
  )
}
