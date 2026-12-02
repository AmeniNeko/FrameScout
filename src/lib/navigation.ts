import type { Location } from '../types/location'

const BAIDU_DIRECTION_URL = 'https://api.map.baidu.com/direction'

/**
 * 生成「百度地图路线规划」外链（idea.md 第 3 条左下角按钮）。
 *
 * - 使用百度地图 Web 端公开的 URL API，只做外链跳转，不在站内实现导航；
 * - 坐标统一传 GCJ-02（coord_type=gcj02，与 locations.json 一致）；
 * - 终点名称优先取自定义名称，便于在百度地图中辨认。
 */
export function buildBaiduDirectionUrl(location: Location): string {
  const name = location.customName ?? location.name
  const params = new URLSearchParams({
    origin: '我的位置',
    destination: `latlng:${location.coordinates.lat.toFixed(6)},${location.coordinates.lng.toFixed(6)}|name:${name}`,
    mode: 'driving',
    coord_type: 'gcj02',
    src: 'webapp.location-scout',
  })
  return `${BAIDU_DIRECTION_URL}?${params.toString()}`
}
