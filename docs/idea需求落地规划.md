# idea.md 需求落地规划

> 本文档追踪 [idea.md](../idea.md) 中的项目构想，逐条给出可行性分析与落地方案，并随实现进度持续更新。
> 更新规则：每完成一个规划子项，在本文件对应条目后标注 ✅ 与提交号；每次 idea.md 变化后重审本文档。
> 状态说明：⬜ 未开始 / 🔨 进行中 / ✅ 已完成。

## 与现状的对照总览

| idea.md 需求 | 现状（阶段 0–3 已完成） | 结论 |
| --- | --- | --- |
| 模式一：地图上实心圆点标记 | ✅ 已实现（16px 圆点，选中填充态） | 保留 |
| hover 圆点 +10% 并出现细圆环 | ❌ 现在是 hover 放大 20% 无圆环 | 改 CSS 即可 |
| hover 上方预览框（地点/图片/标签） | ❌ 未实现 | 用 AMap.InfoWindow 实现 |
| 点击预览框 → 右侧栏详情 + 放大地图 | ⚠️ 点击标记可开详情，但不放大地图 | 新增「聚焦」信号 |
| 模式二：左侧栏（默认收起、左上角图标开关） | ❌ 未实现 | 新建侧栏组件 |
| 搜索框 + 标签筛选 + 地点卡片（三种排列） | ❌ 未实现（说明书阶段 4 待做） | 阶段 4 增强 |
| 标签分类（季节/时间/天气/场景/其他） | ⚠️ 标签是扁平 string[]，无分类展示 | UI 层分组，不改 schema |
| 详情扩展：自定义名称、路线指引、视频卡片（封面/标题/来源） | ⚠️ 详情已有名称/图/标签/简介；缺 3 个可选字段 | Location 加可选字段（见 idea.md 第 6 条） |

**总体可行性结论：全部可用现有技术栈实现（React + TS + Vite + Tailwind + 高德 JSAPI 2.0 + 静态 JSON），零新增依赖。** 与项目整体（AGENTS.md 边界、说明书阶段划分）协调：idea.md 是对说明书阶段 4/5 的交互增强与数据字段扩展，不改变 V1 只读定位。

## 一、模式一：地图标记交互增强

### 1.1 hover 放大 10% + 细圆环
- 方案：修改 `src/styles/globals.css` 中 `.location-marker` 的 `:hover` 规则：`scale: 1.1`（现为 1.2），并用 `::after` 或 box-shadow 画细圆环（如 `box-shadow: 0 0 0 3px rgba(16,185,129,0.35)` 或独立 ring 元素）。
- 可行性：纯 CSS，零风险。

### 1.2 hover 上方预览框（地点、图片、标签）
- 方案：`AMap.InfoWindow`（官方类型包已有 `AMap.InfoWindow`）。
  - `marker.on('mouseover')` → 打开 InfoWindow，锚点在标记上方（`offset` 上移），内容为自定义 DOM（名称 + 首张图片缩略图 + 标签 chips，复用 Tailwind 类）。
  - `marker.on('mouseout')` → 延迟 ~150ms 关闭；鼠标移入 InfoWindow 内容 DOM 时取消关闭（避免窗口内容不可交互/悬停）。
  - 地图拖动/缩放时关闭窗口（`map.on('mapmove')`），避免窗口与标记错位。
- 触屏兼容：仅 `matchMedia('(hover: hover)')` 为真时挂 hover 预览；移动端点按标记直接走现有选中逻辑。
- 风险与对策：
  - 高德默认 InfoWindow 白色气泡样式需覆盖（全局覆盖 `.amap-info-*` 或在内容根节点上强设样式）；缩略图用 `loading="lazy"` 防 hover 卡顿。
  - 预览框内容点击与 marker click 冲突：预览框点击 = 选中 + 聚焦放大（见 1.3），不再冒泡到 marker。

### 1.3 点击预览框 → 右侧栏详情 + 放大地图
- 方案：引入统一「聚焦」信号，保持单向数据流：
  - `App` 新增状态 `focusLocationId: string | null`；`MapView` 新增 prop `focusLocationId`，effect 响应变化后执行 `map.setZoomAndCenter(坐标, max(当前 zoom, FOCUS_ZOOM))`，聚焦级别 `FOCUS_ZOOM = 15` 作为常量放入 `mapConfig.ts`（可调，已确认默认 15）。
  - 预览框点击 → `onSelectLocation(id)` + `setFocusLocationId(id)`（在 App 统一处理）。
  - 卡片点击（模式二）→ 同样走该信号。
  - 直接点击地图圆点 → 仅 `setSelectedLocationId`（保持说明书「选中变化不移动地图」验收行为不变）。
- 注意：详情栏出现会挤压地图容器（flex 布局），`ResizeObserver` 已处理 resize；聚焦放在 `requestAnimationFrame` 后执行，保证按新容器尺寸计算。
- 详情栏与聚焦联动：若聚焦时详情栏由 `selectedLocationId` 同时打开，时序为「先选中 → 布局变化 → rAF 聚焦」，可接受。

## 二、模式二：左侧栏（搜索 + 筛选 + 卡片）

### 2.1 侧栏容器与开关
- 桌面（≥lg）：左侧栏默认**收起**，展开宽度 `w-72`（288px）；开关为 Header 最左侧的图标按钮（参考 AI 网页端侧栏开关）。收起/展开只隐藏，不卸载内容，搜索与筛选状态保留。
- 布局（已确认：地图尽量 ≥ 视口 1/2）：`xl` 及以上左栏与右侧详情栏均为流内列、各 `w-72`，1280px 宽下地图约 672px（52.5%）满足要求；`lg–xl` 详情栏改为右侧浮层；`<lg` 左侧栏改为覆盖式抽屉，详情栏 `md–xl` 为右侧浮层、`<md` 为底部抽屉。
- 右侧详情栏同样可手动折叠/展开（Header 右侧按钮）：折叠只隐藏面板、保留当前选中地点与内容，再次展开恢复原详情，不影响左侧栏内容。
- 移动（<md）：侧栏变为覆盖式抽屉（`fixed inset-y-0 left-0 z-30 w-[85vw] max-w-sm` + 半透明遮罩），开关按钮放在 Header 左上。
- 与移动端详情抽屉的层级协调：详情抽屉 z-20，侧栏抽屉 z-30；两者可互斥（打开侧栏时若详情开着手动收起其一，或允许叠加，实施时定）。

### 2.2 搜索 + 标签筛选
- 搜索框：名称不区分大小写包含匹配（含 `customName`），`trim` 后为空不过滤。
- 标签筛选：按分类分组展示 chips。
  - 分类配置集中在 `src/lib/search/tagCategories.ts`：固定组「季节（春/夏/秋/冬）、时间（清晨/上午/正午/下午/傍晚/黑夜）、天气（晴/阴/雨/雪/雾）、场景（江景/湖景/夜景/日落逆光/火烧云/蓝调/稻田/都市/地标/历史建筑等，可扩展）」+ 动态「其他」组（数据中出现但未归类的词条自动落入，加新词条无需改代码——vibe coding 友好）。
  - 多选逻辑（已确认）：组内多选 OR，跨组 AND（如「夏天」AND「夕阳」）；「其他」组内 OR。该语义写入 UI 提示文案。
- 过滤是纯函数：`src/lib/search/filterLocations.ts` 导出 `filterLocations(locations, query, activeTags)`，`useMemo` 派生；`MapView` 接收**过滤后**的列表 → 标记随筛选联动（说明书阶段 4 验收要求）。
- 空结果提示 + 「清除筛选」恢复全部。

### 2.3 地点卡片与排列方式
- `LocationCard` 支持三种 `viewMode`：`list`（带图一列：图左文右，**默认**）、`grid`（带图两列：图上文下）、`compact`（纯文字）。切换控件为侧栏内分段按钮，状态存 `App`。
- 卡片内容：名称（customName ?? name）、标签、首图（无图显示占位）；点击卡片 → `setSelectedLocationId(id)` + `setFocusLocationId(id)`（地图转到位置并放大，右侧栏出详情——与 idea「点击卡片后类似模式一」一致）。

## 三、详情扩展字段

- `Location` 类型新增可选字段（`src/types/location.ts`）：
  - `customName?: string`（自定义名称，可选；详情标题显示 `customName ?? name`，有自定义名时副标题显示 `name`）
  - `routeGuide?: string[]`（详细路线指引，可选，按步骤列表渲染）
  - `videoLinks?: { title: string; url: string; cover?: string; source?: string }[]`（相关视频，可选；详情中以**视频卡片**展示：封面图（缺省占位）、标题、来源/平台，点击外链原页面。自动抓取封面/标题需后端代理，V1 手动填写，见 idea.md 第 6 条）
- `parseLocations.ts` 扩展校验：可选字段类型错误 → 忽略该字段并记 warning，**不使整条记录失效**（与现有 images 处理一致）。
- `PlaceDetail.tsx` 新增小节：「路线指引」（步骤列表）、「相关视频」（卡片列表，`target="_blank" rel="noopener noreferrer"`，仅渲染 http(s) 链接）；标签、简介、例图沿用现有。
- 边界检查：均为 V1 只读详情内容的自然扩展，不引入账号/编辑/后端，符合 AGENTS.md 边界。

## 四、模块划分（新增/修改文件清单）

新增：
- `src/lib/search/tagCategories.ts` — 标签分类配置与归组函数
- `src/lib/search/filterLocations.ts` — 搜索/筛选纯函数
- `src/components/sidebar/Sidebar.tsx` — 侧栏容器（含开关按钮、viewMode 切换、清空筛选）
- `src/components/sidebar/SearchBox.tsx` — 搜索输入
- `src/components/sidebar/TagFilter.tsx` — 分组标签筛选
- `src/components/sidebar/LocationCard.tsx` — 地点卡片（三种排列）
- `src/components/map/MarkerPreview.tsx` — hover 预览框内容（InfoWindow 内 DOM）

修改：
- `src/app/App.tsx` — 布局重构（Header / 主区 [侧栏][地图][详情栏]）、新增 sidebarOpen/viewMode/searchQuery/activeTags/focusLocationId 状态
- `src/components/map/MapView.tsx` + `mapTypes.ts` — hover 事件与 InfoWindow 生命周期、focusLocationId prop 聚焦
- `src/components/map/mapConfig.ts` — `FOCUS_ZOOM` 常量
- `src/styles/globals.css` — 圆点 hover 10% + 圆环、InfoWindow 样式覆盖
- `src/types/location.ts`、`src/lib/data/parseLocations.ts`、`src/components/detail/PlaceDetail.tsx` — 详情扩展字段

## 五、实施阶段计划（与说明书阶段对齐）

| 阶段 | 内容 | 预计工期 | 验收要点 |
| --- | --- | --- | --- |
| 4 | 左侧栏 + 搜索 + 标签分类筛选 + 卡片三种排列 + 筛选联动标记（idea 模式二全部） | 1.5–2 天 | 说明书阶段 4 验收 + idea 模式二逐条（默认收起、图标开关、三排列切换、卡片点击聚焦+详情） |
| 5 | 模式一交互增强（hover +10% 圆环、预览框、点击预览框聚焦放大）+ 移动端侧栏抽屉与整体响应式协调 | 1–1.5 天 | 说明书阶段 5 验收 + idea 模式一逐条（触屏无 hover 不误触、窗口错位防护） |
| 5.5 | 详情扩展字段（customName/routeGuide/videoLinks）+ 校验扩展 | 0.5–1 天 | 可选字段缺省不报错、类型错误记 warning、外链安全属性 |
| 6 | 部署（Cloudflare Pages） | 不变 | 说明书阶段 6 验收 |

每阶段照旧：`npm run build` + `npm run lint` 通过后创建一次 commit，并在本文件更新状态。

## 六、已确认决策（2026-12-03）

1. 聚焦放大级别 `FOCUS_ZOOM = 15` ✅
2. 筛选逻辑「组内 OR、跨组 AND」✅
3. 未归类词条统一进「场景」组（江景/湖景/夜景/日落逆光/火烧云/蓝调/稻田/都市/地标/历史建筑等，可扩展）✅
4. 卡片默认排列「带图一列」（`list`）✅
5. 视频链接：V1 以视频卡片展示（封面+标题+来源，手动填写字段）；自动抓取需后端/代理，不在 V1 范围；已补充为 idea.md 第 6 条 ✅
6. 地图宽度尽量 ≥ 视口 1/2；左右侧栏均可手动开关、互不影响内容 ✅（布局方案见 2.1）

后续新问题随实现更新到本文件。
