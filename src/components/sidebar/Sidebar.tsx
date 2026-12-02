import type { Location } from '../../types/location'
import type { TagGroupView } from '../../lib/search/tagCategories'
import type { CardViewMode } from './types'
import { LocationCard } from './LocationCard'
import { SearchBox } from './SearchBox'
import { TagFilter } from './TagFilter'

interface SidebarProps {
  /** 当前筛选项下的地点（已按搜索与标签过滤）。 */
  locations: Location[]
  visibleCount: number
  totalCount: number
  searchQuery: string
  onSearchChange: (value: string) => void
  tagGroups: TagGroupView[]
  activeTags: ReadonlySet<string>
  onToggleTag: (tag: string) => void
  onClearFilters: () => void
  filtersActive: boolean
  /** 详细标签筛选是否展开（漏斗按钮控制；默认收起，只保留搜索框）。 */
  filtersOpen: boolean
  onToggleFilters: () => void
  viewMode: CardViewMode
  onViewModeChange: (mode: CardViewMode) => void
  selectedLocationId: string | null
  onSelectLocation: (locationId: string) => void
  /** 移动端抽屉的关闭入口；桌面常驻栏不传。 */
  onClose?: () => void
}

const VIEW_MODE_OPTIONS: { mode: CardViewMode; label: string; icon: React.ReactNode }[] = [
  {
    mode: 'list',
    label: '带图一列',
    icon: (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="1.5" y="1.5" width="5" height="5" rx="1" />
        <rect x="1.5" y="9.5" width="5" height="5" rx="1" />
        <path d="M9.5 3h5M9.5 5.5h3M9.5 11h5M9.5 13.5h3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    mode: 'grid',
    label: '带图两列',
    icon: (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" />
        <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" />
        <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" />
        <rect x="9" y="9" width="5.5" height="5.5" rx="1" />
      </svg>
    ),
  },
  {
    mode: 'compact',
    label: '纯文字',
    icon: (
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M2 3.5h12M2 6.5h12M2 9.5h12M2 12.5h7" strokeLinecap="round" />
      </svg>
    ),
  },
]

/** 经典「漏斗 + 横杠」筛选图标。 */
function FunnelIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 5h16l-6.2 7.1V17L10.2 19v-6.9L4 5Z" strokeLinejoin="round" />
      <path d="M4 21.5h16" strokeLinecap="round" />
    </svg>
  )
}

/** 左侧地点栏（idea.md 模式二）：搜索、分组标签筛选与地点卡片列表。 */
export function Sidebar({
  locations,
  visibleCount,
  totalCount,
  searchQuery,
  onSearchChange,
  tagGroups,
  activeTags,
  onToggleTag,
  onClearFilters,
  filtersActive,
  filtersOpen,
  onToggleFilters,
  viewMode,
  onViewModeChange,
  selectedLocationId,
  onSelectLocation,
  onClose,
}: SidebarProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-cream-200 px-3 py-2.5">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-ink-900">地点</h2>
          <span className="text-xs text-ink-400">{filtersActive ? `${visibleCount} / ${totalCount}` : totalCount}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="flex rounded-md border border-cream-300 bg-cream-100 p-0.5" role="group" aria-label="卡片排列方式">
            {VIEW_MODE_OPTIONS.map((option) => (
              <button
                key={option.mode}
                type="button"
                title={option.label}
                aria-label={option.label}
                aria-pressed={viewMode === option.mode}
                onClick={() => onViewModeChange(option.mode)}
                className={`flex h-6 w-6 items-center justify-center rounded transition-colors ${
                  viewMode === option.mode ? 'bg-[#fffdf8] text-emerald-600 shadow-sm' : 'text-ink-400 hover:text-ink-700'
                }`}
              >
                {option.icon}
              </button>
            ))}
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭地点侧栏"
              className="flex h-6 w-6 items-center justify-center rounded text-ink-400 transition-colors hover:bg-cream-200 hover:text-ink-700 lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>

      <div className="space-y-3 border-b border-cream-200 px-3 py-3">
        <SearchBox value={searchQuery} onChange={onSearchChange} />
        {/* 漏斗按钮：展开/收起详细标签筛选，收起时不占用侧栏空间。 */}
        <button
          type="button"
          onClick={onToggleFilters}
          aria-expanded={filtersOpen}
          aria-label={filtersOpen ? '收起标签筛选' : '展开标签筛选'}
          className="flex w-full items-center justify-between rounded-lg border border-cream-300 bg-cream-100/70 px-2.5 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:bg-cream-200/70"
        >
          <span className="flex items-center gap-1.5">
            <FunnelIcon />
            标签筛选
            {activeTags.size > 0 ? (
              <span className="rounded-full bg-emerald-500 px-1.5 text-[10px] leading-4 text-white">{activeTags.size}</span>
            ) : null}
          </span>
          <svg
            viewBox="0 0 16 16"
            className={`h-3 w-3 text-ink-400 transition-transform duration-150 ${filtersOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {filtersOpen ? <TagFilter groups={tagGroups} activeTags={activeTags} onToggleTag={onToggleTag} /> : null}
        {filtersActive ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs text-emerald-600 transition-colors hover:text-emerald-700 hover:underline"
          >
            清除全部筛选
          </button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {locations.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center">
            <p className="text-sm text-ink-500">没有符合条件的地点</p>
            {filtersActive ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                清除筛选
              </button>
            ) : (
              <p className="text-xs text-ink-400">在 public/data/locations.json 中添加地点后刷新页面</p>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-2">
            {locations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                viewMode={viewMode}
                selected={location.id === selectedLocationId}
                onSelect={onSelectLocation}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {locations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                viewMode={viewMode}
                selected={location.id === selectedLocationId}
                onSelect={onSelectLocation}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
