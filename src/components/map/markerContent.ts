import type { Location } from '../../types/location'

/** 生成地图标记的 DOM 内容（选中态通过 CSS class 区分）。 */
export function createMarkerContent(location: Location, selected: boolean): HTMLDivElement {
  const element = document.createElement('div')
  element.className = selected ? 'location-marker location-marker--selected' : 'location-marker'
  element.dataset.locationId = location.id
  element.title = location.name
  return element
}
