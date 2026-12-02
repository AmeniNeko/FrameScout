import type { LatLng } from '../../lib/geo'

/**
 * 地图初始视野。
 *
 * 阶段 1 使用武汉市中心附近的占位视野；阶段 2 接入地点数据后，
 * 应改为根据全部地点计算合适视野，且坐标需用高德坐标拾取器核实。
 */
export const DEFAULT_MAP_CENTER: LatLng = { lat: 30.5928, lng: 114.3055 }

/** 初始缩放级别（城市级视野）。 */
export const DEFAULT_MAP_ZOOM = 12
