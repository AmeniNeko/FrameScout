import type { Location } from '../../types/location'
import { tagCategoryOf } from './tagCategories'

export interface LocationFilters {
  /** 搜索词：名称包含匹配（不区分大小写，首尾空白忽略）。 */
  query: string
  /** 已选标签：组内 OR、跨组 AND。 */
  activeTags: ReadonlySet<string>
}

/**
 * 搜索 + 标签筛选（说明书阶段 4 / idea.md 模式二）。
 *
 * 纯函数，便于组件层 useMemo 派生；筛选结果同时用于侧栏卡片与地图标记。
 */
export function filterLocations(locations: Location[], filters: LocationFilters): Location[] {
  const query = filters.query.trim().toLowerCase()
  if (query === '' && filters.activeTags.size === 0) {
    return locations
  }

  // 按标签所属分类归组：同一组内是 OR 关系，不同组之间是 AND 关系。
  const activeByGroup = new Map<string, Set<string>>()
  for (const tag of filters.activeTags) {
    const groupId = tagCategoryOf(tag)
    let groupTags = activeByGroup.get(groupId)
    if (!groupTags) {
      groupTags = new Set<string>()
      activeByGroup.set(groupId, groupTags)
    }
    groupTags.add(tag)
  }

  return locations.filter((location) => {
    if (query !== '' && !location.name.toLowerCase().includes(query)) {
      return false
    }
    for (const groupTags of activeByGroup.values()) {
      if (!location.tags.some((tag) => groupTags.has(tag))) {
        return false
      }
    }
    return true
  })
}
