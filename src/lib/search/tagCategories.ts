import type { Location } from '../../types/location'

export interface TagCategory {
  id: string
  label: string
  tags: string[]
}

/** 侧栏筛选展示用的标签组（只保留数据中出现过的标签）。 */
export interface TagGroupView {
  id: string
  label: string
  tags: string[]
}

/** 未归类词条并入的组（idea.md 决策：不显示「其他」组，统统归入场景）。 */
export const SCENE_GROUP_ID = 'scene'

/**
 * 固定标签分类（idea.md 第 4 条：季节/时间/天气/场景）。
 *
 * 数据里的标签仍是扁平 string[]，分类只发生在 UI 层：
 * 新增「场景」词条时把词加进 scene.tags 即可，无需改数据与组件；
 * 未在列表里的词条会并入场景组（见 tagCategoryOf）。
 */
export const TAG_CATEGORIES: TagCategory[] = [
  { id: 'season', label: '季节', tags: ['春', '夏', '秋', '冬'] },
  { id: 'time', label: '时间', tags: ['清晨', '上午', '正午', '下午', '傍晚', '黑夜'] },
  { id: 'weather', label: '天气', tags: ['晴', '阴', '雨', '雪', '雾', '多云'] },
  {
    id: SCENE_GROUP_ID,
    label: '场景',
    tags: [
      '江景',
      '湖景',
      '夜景',
      '日落逆光',
      '火烧云',
      '蓝调',
      '稻田',
      '城市',
      '山地',
      '人文',
      '历史建筑',
      '桥梁',
      '山林',
      '街拍',
      '都市',
      '地标',
    ],
  },
]

const TAG_TO_GROUP = new Map<string, string>(
  TAG_CATEGORIES.flatMap((category) => category.tags.map((tag) => [tag, category.id] as const)),
)

/** 标签所属分类 ID；未归类的词条并入「场景」组。 */
export function tagCategoryOf(tag: string): string {
  return TAG_TO_GROUP.get(tag) ?? SCENE_GROUP_ID
}

/** 把地点数据中出现过的标签按分类归组；空组会被过滤掉。 */
export function buildTagGroups(locations: Location[]): TagGroupView[] {
  const present = new Set<string>()
  for (const location of locations) {
    for (const tag of location.tags) {
      present.add(tag)
    }
  }

  const groups: TagGroupView[] = TAG_CATEGORIES.map((category) => ({
    id: category.id,
    label: category.label,
    tags: category.tags.filter((tag) => present.has(tag)),
  }))

  const unclassified: string[] = []
  for (const tag of present) {
    if (!TAG_TO_GROUP.has(tag)) {
      unclassified.push(tag)
    }
  }
  unclassified.sort((a, b) => a.localeCompare(b, 'zh'))

  const sceneGroup = groups.find((group) => group.id === SCENE_GROUP_ID)
  if (sceneGroup) {
    sceneGroup.tags.push(...unclassified)
  }

  return groups.filter((group) => group.tags.length > 0)
}
