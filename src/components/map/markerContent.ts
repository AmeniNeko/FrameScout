import type { Location } from '../../types/location'

/** 生成地图标记的 DOM 内容（选中态通过 CSS class 区分）。 */
export function createMarkerContent(location: Location, selected: boolean): HTMLDivElement {
  const element = document.createElement('div')
  element.className = selected ? 'location-marker location-marker--selected' : 'location-marker'
  element.dataset.locationId = location.id
  element.title = location.name
  return element
}

/** 生成用户定位点的 DOM 内容（蓝点，不参与地点选中的视觉体系）。 */
export function createUserLocationContent(): HTMLDivElement {
  const element = document.createElement('div')
  element.className = 'user-location-marker'
  element.title = '我的位置'
  return element
}
