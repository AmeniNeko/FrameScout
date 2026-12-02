import type { LatLng } from '../../lib/geo'

/**
 * 地图默认视野（未授权定位时的回退中心）。
 *
 * 当前示例数据取自示例城市，因此默认中心取该城市中心附近（坐标需用高德坐标拾取器核实）。
 * 定位成功后会由 App 通过 ViewRequest 把视野移到用户位置。
 */
export const DEFAULT_MAP_CENTER: LatLng = { lat: 30.5928, lng: 114.3055 }

/** 初始缩放级别（城市级视野）。 */
export const DEFAULT_MAP_ZOOM = 12

/** 定位成功后跟随到用户位置的缩放级别（比默认视野更近，便于查看周边点位）。 */
export const LOCATE_ZOOM = DEFAULT_MAP_ZOOM + 2

/** 聚焦单个地点时的缩放级别（idea.md 模式一/二：放大地图）。 */
export const FOCUS_ZOOM = 15

/**
 * 缩放档位（idea.md 第 7 条）：1 = 默认视野，之后每档 +1 级缩放，共 9 档。
 *
 * 档位只影响地图缩放级别，不做 CSS 缩放；标记尺寸由场景组决定（见 markerContent.ts）。
 */
export const ZOOM_ROUNDS = 9

/** 档位 → 缩放级别：1 → 12（默认视野），2 → 13，…，9 → 20。 */
export function zoomForRound(round: number): number {
  return Math.min(DEFAULT_MAP_ZOOM + round - 1, 20)
}

/** 缩放级别 → 档位（滚轮缩放后同步浮标高亮）。 */
export function roundForZoom(zoom: number): number {
  return Math.min(ZOOM_ROUNDS, Math.max(1, Math.round(zoom - DEFAULT_MAP_ZOOM + 1)))
}

/** 高德自定义地图样式的分享链接前缀（形如 `amap://styles/<样式ID>`）。 */
const MAP_STYLE_PREFIX = 'amap://styles/'

/**
 * 解析自定义地图样式配置：
 * - 未配置时返回 undefined（使用高德默认样式）；
 * - 支持直接填写样式 ID（自动补全 `amap://styles/` 前缀）；
 * - 变量名优先 `VITE_AMAP_MAP_STYLE`，兼容简写 `VITE_AMAP_STYLE`。
 *
 * 样式在控制台「自定义地图」中创建并发布，修改 `.env.local` 后 Vite 会自动重启。
 */
export function resolveMapStyle(env: {
  readonly VITE_AMAP_MAP_STYLE?: string
  readonly VITE_AMAP_STYLE?: string
}): string | undefined {
  const raw = (env.VITE_AMAP_MAP_STYLE ?? env.VITE_AMAP_STYLE ?? '').trim()
  if (!raw) {
    return undefined
  }
  return raw.startsWith(MAP_STYLE_PREFIX) ? raw : `${MAP_STYLE_PREFIX}${raw}`
}
