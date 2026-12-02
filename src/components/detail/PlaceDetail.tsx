import { useEffect } from 'react'
import type { Location } from '../../types/location'
import { PlaceImage } from './PlaceImage'

interface PlaceDetailProps {
  location: Location | null
  onClose?: () => void
}

function NoImagesPlaceholder() {
  return (
    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-200 bg-slate-50 text-slate-400">
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 15 5-5 4 4 3-3 6 6" />
        <circle cx="16" cy="9" r="1.5" />
      </svg>
      <p className="text-xs">暂无参考图片</p>
    </div>
  )
}

/** 地点详情面板（说明书 §5.4 / §7.3）：名称、标签、图片、说明与关闭。 */
export function PlaceDetail({ location, onClose }: PlaceDetailProps) {
  // 选中地点时支持 Esc 关闭详情（阶段 5 键盘可操作性的基础）。
  useEffect(() => {
    if (!location) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose?.()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [location, onClose])

  if (!location) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-10 text-center">
        <p className="text-sm font-medium text-slate-600">点击地图上的标记查看地点详情</p>
        <p className="text-xs text-slate-400">详情包含参考图片、取景标签与现场说明</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900">{location.name}</h2>
          {location.tags.length > 0 ? (
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {location.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-700">
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭详情"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {location.images.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {location.images.map((image, index) => (
              <PlaceImage
                key={`${image.src}-${index}`}
                image={image}
                eager={index === 0}
                className={index === 0 ? 'col-span-2 aspect-[4/3]' : 'aspect-square'}
              />
            ))}
          </div>
        ) : (
          <NoImagesPlaceholder />
        )}
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{location.description}</p>
      </div>
    </div>
  )
}
