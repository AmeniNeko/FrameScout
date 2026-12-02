import type { Location } from '../../types/location'
import type { CardViewMode } from './types'

interface LocationCardProps {
  location: Location
  viewMode: CardViewMode
  selected: boolean
  onSelect: (locationId: string) => void
}

const BASE_CARD =
  'w-full rounded-lg border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-500'
const SELECTED_CARD = 'border-emerald-300 bg-emerald-50'
const UNSELECTED_CARD = 'border-slate-200 bg-white hover:border-emerald-200 hover:bg-slate-50'

/** 卡片缩略图：无图时显示首字占位，不虚构图片。 */
function CardThumb({ location, className }: { location: Location; className?: string }) {
  const image = location.images[0]
  if (!image) {
    return (
      <span
        className={`flex items-center justify-center rounded-md bg-slate-100 text-base font-semibold text-slate-300 ${className ?? ''}`}
        aria-hidden="true"
      >
        {location.name.slice(0, 1)}
      </span>
    )
  }
  return <img src={image.src} alt="" loading="lazy" className={`rounded-md object-cover ${className ?? ''}`} />
}

/** 地点卡片：支持三种排列方式（idea.md 模式二）。 */
export function LocationCard({ location, viewMode, selected, onSelect }: LocationCardProps) {
  const cardClass = `${BASE_CARD} ${selected ? SELECTED_CARD : UNSELECTED_CARD}`
  const handleClick = () => onSelect(location.id)
  const tagSummary = location.tags.slice(0, 3).join(' · ')

  if (viewMode === 'list') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-current={selected ? 'true' : undefined}
        aria-label={`查看地点：${location.name}`}
        className={`${cardClass} flex items-center gap-2.5 p-2`}
      >
        <CardThumb location={location} className="h-14 w-14 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-slate-800">{location.name}</span>
          {tagSummary !== '' ? (
            <span className="mt-0.5 block truncate text-xs text-slate-500">{tagSummary}</span>
          ) : null}
        </span>
      </button>
    )
  }

  if (viewMode === 'grid') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-current={selected ? 'true' : undefined}
        aria-label={`查看地点：${location.name}`}
        className={`${cardClass} overflow-hidden`}
      >
        <CardThumb location={location} className="aspect-[4/3] w-full rounded-none" />
        <span className="block p-1.5">
          <span className="block truncate text-xs font-medium text-slate-800">{location.name}</span>
          {tagSummary !== '' ? (
            <span className="mt-0.5 block truncate text-[11px] text-slate-500">{tagSummary}</span>
          ) : null}
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-current={selected ? 'true' : undefined}
      aria-label={`查看地点：${location.name}`}
      className={`${cardClass} px-2.5 py-1.5`}
    >
      <span className="block truncate text-sm text-slate-800">{location.name}</span>
      {tagSummary !== '' ? <span className="block truncate text-[11px] text-slate-500">{tagSummary}</span> : null}
    </button>
  )
}
