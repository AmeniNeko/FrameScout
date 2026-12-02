import { useEffect, useState } from 'react'
import type { Location, VideoInfo } from '../../types/location'
import { buildBaiduDirectionUrl } from '../../lib/navigation'
import { PlaceImage } from './PlaceImage'

interface PlaceDetailProps {
  location: Location | null
  onClose?: () => void
}

function NoImagesPlaceholder() {
  return (
    <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-cream-300 bg-cream-100 text-ink-400">
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 15 5-5 4 4 3-3 6 6" />
        <circle cx="16" cy="9" r="1.5" />
      </svg>
      <p className="text-xs">暂无参考图片</p>
    </div>
  )
}

/** 视频参考卡片（idea.md 第 6 条）：粘贴视频链接后以封面/标题/来源的样式展示。 */
function VideoCard({ video }: { video: VideoInfo }) {
  return (
    <a
      href={video.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`打开视频：${video.title}`}
      className="flex gap-2.5 rounded-xl border border-cream-300 bg-[#fffdf8] p-2 transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
    >
      {video.cover ? (
        <img src={video.cover} alt="" loading="lazy" className="h-16 w-24 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-ink-900 text-white" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 block text-xs font-medium leading-5 text-ink-900">{video.title}</span>
        {video.source ? <span className="mt-0.5 block text-[10px] text-ink-400">{video.source}</span> : null}
        <span className="mt-1 block text-[10px] text-emerald-600">视频参考 · 点击查看</span>
      </span>
    </a>
  )
}

/** 地点详情面板（说明书 §5.4 / §7.3 + idea.md 第 5/6 条扩展字段）。 */
export function PlaceDetail({ location, onClose }: PlaceDetailProps) {
  const [copied, setCopied] = useState(false)
  const locationId = location?.id ?? null

  // 选中地点时支持 Esc 关闭详情（键盘可操作性）。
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

  // 切换地点时重置「已复制」状态。
  useEffect(() => {
    setCopied(false)
  }, [locationId])

  if (!location) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-10 text-center">
        <p className="text-sm font-medium text-ink-700">点击地图上的标记查看地点详情</p>
        <p className="text-xs text-ink-400">详情包含参考图片、取景标签与现场说明</p>
      </div>
    )
  }

  const title = location.customName ?? location.name
  const coordinateText = `${location.coordinates.lat.toFixed(5)}, ${location.coordinates.lng.toFixed(5)}`

  const handleCopyCoordinate = async () => {
    try {
      await navigator.clipboard.writeText(coordinateText)
      setCopied(true)
      window.setTimeout(() => {
        setCopied(false)
      }, 1500)
    } catch {
      // 剪贴板不可用（权限或非安全上下文）时忽略，不打断浏览。
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-cream-200 px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink-900">{title}</h2>
          {location.customName ? (
            <p className="mt-0.5 truncate text-[11px] text-ink-400">原名：{location.name}</p>
          ) : null}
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
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-700"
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

        {/* 坐标（GCJ-02）：与数据源一致，可直接粘贴到高德坐标拾取器核实。 */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-500">
          <span>坐标（GCJ-02）：{coordinateText}</span>
          <button
            type="button"
            onClick={handleCopyCoordinate}
            aria-label="复制坐标"
            className="rounded-md border border-cream-300 bg-cream-100 px-1.5 py-0.5 text-[11px] text-ink-600 transition-colors hover:bg-cream-200"
          >
            {copied ? '已复制' : '复制'}
          </button>
        </div>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-ink-700">{location.description}</p>

        {/* 百度地图路线规划外链（idea.md 第 3 条）：移动端在详情面板内提供同一入口。 */}
        <div className="mt-3">
          <a
            href={buildBaiduDirectionUrl(location)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`用百度地图规划到「${title}」的路线`}
            className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-50 px-3 py-1.5 text-xs font-medium text-ink-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="6" cy="18" r="2.2" />
              <circle cx="18" cy="6" r="2.2" />
              <path d="M7.8 17.2 16.2 8.8" strokeLinecap="round" />
            </svg>
            在百度地图中规划路线
          </a>
        </div>

        {location.routeGuide ? (
          <section className="mt-4">
            <h3 className="text-xs font-semibold text-ink-900">路线指引</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink-700">{location.routeGuide}</p>
          </section>
        ) : null}

        {location.video ? (
          <section className="mt-4">
            <h3 className="text-xs font-semibold text-ink-900">视频参考</h3>
            <div className="mt-1.5">
              <VideoCard video={location.video} />
            </div>
          </section>
        ) : null}
      </div>
    </div>
  )
}
