import { useState } from 'react'
import type { PlaceImage as PlaceImageData } from '../../types/location'

interface PlaceImageProps {
  image: PlaceImageData
  className?: string
  /** 首张图片优先加载（可视为封面），其余懒加载。 */
  eager?: boolean
}

/** 单张参考图片：懒加载、加载失败显示统一占位（说明书 §4.5）。 */
export function PlaceImage({ image, className, eager = false }: PlaceImageProps) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        role="img"
        aria-label={`${image.alt}（图片加载失败）`}
        className={`flex flex-col items-center justify-center gap-1 rounded-lg bg-slate-100 text-xs text-slate-400 ${className ?? ''}`}
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 15 5-5 4 4 3-3 6 6" />
          <circle cx="16" cy="9" r="1.5" />
        </svg>
        <span>图片加载失败</span>
      </div>
    )
  }

  return (
    <figure className={`relative overflow-hidden rounded-lg bg-slate-100 ${className ?? ''}`}>
      <img
        src={image.src}
        alt={image.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover"
        onError={() => setFailed(true)}
      />
      {image.caption ? (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/70 to-transparent px-2 py-1 text-[11px] text-white">
          {image.caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
