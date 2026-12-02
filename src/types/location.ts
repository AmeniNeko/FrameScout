/**
 * 地点数据模型（说明书 §4.2 + idea.md 第 5/6 条扩展字段）。
 *
 * 坐标统一为 GCJ-02（高德坐标系），数据中使用 `{ lat, lng }` 对象，
 * 仅在调用高德 API 的边界处转换为 `[lng, lat]` 数组。
 */
export interface Coordinates {
  lat: number
  lng: number
}

export interface PlaceImage {
  src: string
  alt: string
  caption?: string
}

/**
 * 视频参考（idea.md 第 6 条）。
 *
 * V1 采用手动填写（标题 + 链接必填，封面与来源可选），
 * 展示成类似「QQ 分享 B 站视频」的卡片；自动抓取元信息需要后端，不在 V1 范围。
 */
export interface VideoInfo {
  title: string
  url: string
  cover?: string
  source?: string
}

export interface Location {
  id: string
  name: string
  /** 自定义显示名称（可选）：详情面板优先展示，原名作为副标题保留。 */
  customName?: string
  coordinates: Coordinates
  description: string
  tags: string[]
  images: PlaceImage[]
  /** 路线指引（可选）：从哪门进、公交、停车等现场信息。 */
  routeGuide?: string
  /** 视频参考（可选）。 */
  video?: VideoInfo
}
