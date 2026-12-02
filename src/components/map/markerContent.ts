import type { Location } from '../../types/location'

/**
 * 场景标签 → 标记尺寸档位（idea.md 第 7 条：A/B/C/D 组依次放大 10%，用于区分重叠标记）。
 * 数据中的标签仍是扁平的，尺寸只在渲染层按首个命中的场景组计算。
 */
const MARKER_SCALE_GROUPS: ReadonlyArray<{ tag: string; scale: number }> = [
  { tag: '江景', scale: 1 },
  { tag: '湖景', scale: 1.1 },
  { tag: '山地', scale: 1.2 },
  { tag: '人文', scale: 1.3 },
  { tag: '城市', scale: 1.4 },
]

/** 标记尺寸：命中场景组时按档位递增，未命中时使用默认尺寸。 */
function markerScaleOf(location: Location): number {
  for (const group of MARKER_SCALE_GROUPS) {
    if (location.tags.includes(group.tag)) {
      return group.scale
    }
  }
  return 1
}

/**
 * 生成地图标记的 DOM 内容。
 *
 * - 选中态通过 CSS class 区分；
 * - mousedown 时阻止默认行为，避免高德地图容器获得焦点后在标记上显示文本光标；
 * - `--marker-scale` 控制标记尺寸档位（见 MARKER_SCALE_GROUPS）。
 */
export function createMarkerContent(location: Location, selected: boolean): HTMLDivElement {
  const element = document.createElement('div')
  element.className = selected ? 'location-marker location-marker--selected' : 'location-marker'
  element.dataset.locationId = location.id
  element.title = location.name
  element.style.setProperty('--marker-scale', String(markerScaleOf(location)))
  element.addEventListener('mousedown', (event) => {
    // 阻止浏览器把点击落到高德容器上（容器 tabindex=0，会拿到焦点并绘制文本光标）。
    event.preventDefault()
  })
  return element
}

/** 生成用户定位点的 DOM 内容（蓝点，不参与地点选中的视觉体系）。 */
export function createUserLocationContent(): HTMLDivElement {
  const element = document.createElement('div')
  element.className = 'user-location-marker'
  element.title = '我的位置'
  element.addEventListener('mousedown', (event) => {
    event.preventDefault()
  })
  return element
}
