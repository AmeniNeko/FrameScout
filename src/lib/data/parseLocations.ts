import type { Coordinates, Location, PlaceImage } from '../../types/location'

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

    const uniqueTags = [...new Set(tags.map((tag) => tag.trim()).filter((tag) => tag !== ''))]
    seenIds.add(id)
    locations.push({ id, name, coordinates, description, tags: uniqueTags, images: images.images })
  })

  return { locations, warnings }
}
