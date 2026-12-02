import type { Coordinates, Location, PlaceImage, VideoInfo } from '../../types/location'

export interface ParseLocationsResult {
  locations: Location[]
  warnings: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

/** 可选文本字段：非空字符串才采纳，空串/缺省一律视为未配置。 */
function parseOptionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

/** 视频参考（idea.md 第 6 条）：title + url 必填，cover/source 可选；无效时整体忽略。 */
function parseVideo(value: unknown): { video?: VideoInfo; problem?: string } {
  if (value === undefined) {
    return {}
  }
  if (!isRecord(value)) {
    return { problem: 'video 应为对象' }
  }
  const title = parseOptionalText(value.title)
  const url = parseOptionalText(value.url)
  if (!title || !url) {
    return { problem: 'video 缺少 title 或 url' }
  }
  const video: VideoInfo = { title, url }
  const cover = parseOptionalText(value.cover)
  if (cover) {
    video.cover = cover
  }
  const source = parseOptionalText(value.source)
  if (source) {
    video.source = source
  }
  return { video }
}

function parseCoordinates(value: unknown): Coordinates | null {
  if (!isRecord(value)) {
    return null
  }
  const { lat, lng } = value
  if (!isFiniteNumber(lat) || !isFiniteNumber(lng)) {
    return null
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null
  }
  return { lat, lng }
}

function parseImages(value: unknown): { images: PlaceImage[]; problems: string[] } | null {
  if (!Array.isArray(value)) {
    return null
  }
  const images: PlaceImage[] = []
  const problems: string[] = []
  value.forEach((item, index) => {
    if (!isRecord(item) || typeof item.src !== 'string' || item.src.trim() === '') {
      problems.push(`images[${index}] 缺少 src`)
      return
    }
    if (typeof item.alt !== 'string' || item.alt.trim() === '') {
      problems.push(`images[${index}] 缺少 alt`)
      return
    }
    if (item.caption !== undefined && typeof item.caption !== 'string') {
      problems.push(`images[${index}].caption 不是字符串`)
      return
    }
    const image: PlaceImage = { src: item.src.trim(), alt: item.alt.trim() }
    if (typeof item.caption === 'string') {
      image.caption = item.caption
    }
    images.push(image)
  })
  return { images, problems }
}

/**
 * 解析并校验 `public/data/locations.json`（说明书 §4.4）。
 *
 * - 顶层必须是数组；
 * - 每条记录校验必需字段，无效记录被跳过并写入 warnings（便于定位错误记录）；
 * - 重复 id 跳过；重复标签去重；
 * - 无效图片被忽略并记录 warning，不使整条记录失效。
 */
export function parseLocations(raw: unknown): ParseLocationsResult {
  if (!Array.isArray(raw)) {
    return { locations: [], warnings: ['地点数据格式错误：顶层必须是数组。'] }
  }

  const locations: Location[] = []
  const warnings: string[] = []
  const seenIds = new Set<string>()

  raw.forEach((item, index) => {
    const label = `第 ${index + 1} 条记录`
    if (!isRecord(item)) {
      warnings.push(`${label}无效：应为对象，已跳过。`)
      return
    }

    const id = typeof item.id === 'string' ? item.id.trim() : ''
    const name = typeof item.name === 'string' ? item.name.trim() : ''
    const coordinates = parseCoordinates(item.coordinates)
    const description = item.description
    const tags = item.tags
    const images = parseImages(item.images)

    if (id === '') {
      warnings.push(`${label}无效：缺少 id，已跳过。`)
      return
    }
    if (seenIds.has(id)) {
      warnings.push(`${label}无效：id「${id}」重复，已跳过。`)
      return
    }
    if (name === '') {
      warnings.push(`${label}（id=${id}）无效：name 为空，已跳过。`)
      return
    }
    if (!coordinates) {
      warnings.push(`${label}（id=${id}）无效：coordinates 缺失或不是有限数值，已跳过。`)
      return
    }
    if (typeof description !== 'string') {
      warnings.push(`${label}（id=${id}）无效：description 缺失，已跳过。`)
      return
    }
    if (!Array.isArray(tags) || tags.some((tag) => typeof tag !== 'string')) {
      warnings.push(`${label}（id=${id}）无效：tags 必须为字符串数组，已跳过。`)
      return
    }
    if (!images) {
      warnings.push(`${label}（id=${id}）无效：images 必须为数组，已跳过。`)
      return
    }

    for (const problem of images.problems) {
      warnings.push(`${label}（id=${id}）：${problem}，对应图片已忽略。`)
    }

    // 可选扩展字段（idea.md 第 5/6 条）：无效值时只忽略该字段，不使整条记录失效。
    const customName = parseOptionalText(item.customName)
    const routeGuide = parseOptionalText(item.routeGuide)
    const videoResult = parseVideo(item.video)
    if (videoResult.problem) {
      warnings.push(`${label}（id=${id}）：${videoResult.problem}，video 已忽略。`)
    }

    const uniqueTags = [...new Set(tags.map((tag) => tag.trim()).filter((tag) => tag !== ''))]
    seenIds.add(id)
    const location: Location = { id, name, coordinates, description, tags: uniqueTags, images: images.images }
    if (customName) {
      location.customName = customName
    }
    if (routeGuide) {
      location.routeGuide = routeGuide
    }
    if (videoResult.video) {
      location.video = videoResult.video
    }
    locations.push(location)
  })

  return { locations, warnings }
}
