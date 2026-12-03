# 外景取景参考地图

个人使用的外景取景地点参考地图：在地图上浏览地点标记，查看每个地点的参考图片、取景标签与现场说明。默认城市由定位结果决定，未授权定位时回退到默认区域；只读展示，适合个人整理与小范围分享。

> 当前进度：阶段 0（技术骨架）、阶段 1（高德地图接入）、阶段 2（地点数据与标记）、阶段 3（地点详情与图片）、阶段 4（搜索、分组标签筛选与卡片侧栏）、阶段 5（浮窗布局、米白配色、悬停预览、9 档缩放、20 个示例点、详情扩展字段）、阶段 5 补充（去城市限定、定位跟随、默认视野）已完成。真实地图显示需要配置高德 Key（见下文「高德 Key 配置」）。

## 技术栈

| 层级 | 方案 |
|---|---|
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 8 |
| 样式 | Tailwind CSS 4 |
| 地图 | 高德地图 JS API 2.0（`@amap/amap-jsapi-loader` 统一加载） |
| 地点数据 | 静态 JSON（`public/data/locations.json`） |
| 图片 | 静态资源（`public/images/`） |
| 部署 | Cloudflare Pages（静态托管） |

## 本地开发

```bash
npm install
npm run dev
```

构建与本地预览生产产物：

```bash
npm run build
npm run preview
```

> Windows 上如果 npm 脚本被执行策略拦截（npm.ps1），可用 `npm.cmd`/`npx.cmd` 代替。

## 高德 Key 配置

1. 在高德开放平台（https://lbs.amap.com）注册个人开发者并创建应用，添加「Web 端（JS API）」类型的 Key，获取 **Key** 与 **安全密钥（securityJsCode）**。
2. 复制 `.env.example` 为 `.env.local`，填入：
   - `VITE_AMAP_KEY`：Web 端 Key（必填）。
   - `VITE_AMAP_SECURITY_CODE`：安全密钥，**仅本地开发使用**。
3. 生产环境禁止把安全密钥打包进前端：必须按高德官方文档配置代理，并通过 `VITE_AMAP_SERVICE_HOST` 指向代理地址（详见说明书 §8.2）。
4. `.env.local` 已被 `.gitignore` 忽略，不要提交真实密钥。

### 自定义地图样式（可选）

1. 在高德开放平台「自定义地图」中创建并发布样式，复制分享链接（形如 `amap://styles/1b0ec0241f0f5295df9947dbbd6503cb`）。
2. 在 `.env.local` 中添加 `VITE_AMAP_MAP_STYLE=amap://styles/<样式ID>`（也可只填样式 ID，会自动补全前缀）。
3. 保存后 Vite 会自动重启；刷新页面即可看到新样式。未配置时使用高德默认样式。

## 地点数据（阶段 2 起启用）

地点数据位于 `public/data/locations.json`。当前内置 **20 条【示例】占位记录**（江景 6、湖景 4、城市 3、山地 4、人文 3），仅用于验证标记、筛选与详情链路：名称为示例标注、坐标与描述为示例资料，正式使用前请替换为真实踩点内容。每条记录格式：

```json
{
  "id": "sample-001",
  "name": "地点名称",
  "coordinates": { "lat": 30.5928, "lng": 114.3055 },
  "description": "现场说明",
  "tags": ["日落逆光", "江景"],
  "images": [
    { "src": "/images/place-01.webp", "alt": "图片内容描述", "caption": "可选说明" }
  ],
  "customName": "可选：自定义展示名称",
  "routeGuide": "可选：路线指引（从哪门进、公交、停车）",
  "video": {
    "title": "可选：视频标题",
    "url": "https://example.com/video",
    "cover": "/images/video-cover.webp",
    "source": "可选：来源（如 B 站）"
  }
}
```

`customName`、`routeGuide`、`video` 均为可选字段；`video` 需同时提供 `title` 与 `url` 才会展示，`cover`、`source` 可省略。

约定：

- 坐标统一使用 **GCJ-02**（高德坐标系），数据中写作 `{ lat, lng }` 对象。
- 图片放入 `public/images/`，页面用 `/images/文件名.webp` 引用。
- `id` 全局唯一且稳定，不得使用数组下标。
- 正式使用前请用高德坐标拾取器核实坐标；不要虚构取景信息。
- 加载时会对每条记录做校验：无效记录会被跳过，页面顶部以警告条列出原因（例如缺少 `alt` 的图片会被忽略）。

## 浮窗侧栏、悬停预览与配色

- 左右两侧均为**浮窗**：开关只滑动面板，不改变地图尺寸；收起时面板移出视口并设置 `aria-hidden`/`inert`。
- 左侧栏默认收起，点标题栏左端的开关按钮展开/收起；收起时内容保留在 DOM 中以便平滑过渡。
- 搜索框按名称包含匹配；标签按 idea 分类分组（季节/时间/天气/场景），未归类词条并入「场景」组（不显示「其他」组），同组标签为 OR、跨组为 AND，可用「清除全部筛选」一键清空；漏斗按钮可展开/收起详细标签，并显示已选标签数量。
- 卡片支持三种排列：带图一列（默认）、带图两列、纯文字；点卡片会选中地点、打开右侧详情并把地图聚焦到该地点。
- 鼠标悬停到地图标记时，标记上方浮现预览卡（图片/名称/标签），不移动地图；点击标记或卡片才打开详情。
- 地图缩放档位共 9 档（1 = 默认视野，2 起每档放大约 2 倍，最高为 20 级）；左侧竖向浮标可点击切换，滚轮缩放时高亮同步。
- 标记尺寸按场景组递增（江景 1.0、湖景 1.1、山地 1.2、人文 1.3、城市 1.4），重叠时更易区分；点击标记不会出现文本光标。
- 详情面板包含：自定义名称（可选）/原名、标签、参考图、GCJ-02 坐标（可复制）、说明、路线指引（可选）、视频参考卡片（可选）。
- 右侧详情面板可折叠，折叠后保留选中状态；地图宽度始终不变。
- 移动端（< 1024px）使用抽屉承载侧栏与详情，选中卡片后自动收起侧栏、弹出详情抽屉。
- 页面整体为米白配色（cream/ink 色板），数据全部来自 `public/data/locations.json`，筛选与状态不写回文件。

## 定位与默认视野

- 页面加载后会尝试浏览器定位一次：定位成功时把默认视野跟随到用户位置（定位结果由 WGS-84 转换为 GCJ-02 后显示为蓝色圆点）。
- 定位是**可选能力**：拒绝授权、浏览器不支持或定位超时时完全不阻塞浏览——地图回退到默认区域，游客可以只读查看全部地点，顶部提示条可关闭。
- 右上角「我的位置」可随时重试定位，「回到默认视野」把地图恢复到默认中心与默认缩放。
- 导航/路线规划按用户要求不在本期实现（不提供站内导航与外部地图跳转）。
- 定位结果只在当前页面内使用，不落盘、不上传；本项目没有账号与编辑权限体系，V1 仍为纯只读。

## 部署到 Cloudflare（阶段 6）

本项目采用「GitHub 存代码 + Cloudflare 托管」：Cloudflare 从 GitHub 仓库构建静态站点，
并运行一个同源 Worker（或 Pages Function）作为高德安全密钥代理；
安全密钥只存在于 Cloudflare 环境变量中，不进入前端产物。

仓库同时支持两种托管形态，按控制台入口选择即可：

- **新版 Workers 流程（推荐）**：新版控制台「设置您的应用程序」会读取仓库根目录的 `wrangler.jsonc`——静态资源目录 `dist`、入口 `worker/index.ts`（`/_AMapService` 代理，其余请求交给静态资源）、构建命令 `npm run build`。
- **旧版 Pages 流程（兼容）**：`functions/_AMapService/[[path]].ts` 作为 Pages Function 提供同一代理（与 Worker 共用 `worker/amapProxy.ts`），构建输出目录 `dist`。

### 1. 推送到 GitHub

- 仓库：`https://github.com/AmeniNeko/FrameScout`（`main` 分支）。

### 2. 在 Cloudflare 创建项目

- 控制台 → Workers 和 Pages → 创建 → 选择 Git 仓库，项目名建议 `framescout`。
- 新版流程读取 `wrangler.jsonc`（静态资源 `./dist`、入口 `worker/index.ts`）；构建命令 `npm run build`、部署命令 `npx wrangler deploy`、预览命令默认即可（构建命令与变量在 Cloudflare Settings → Build 中配置，`wrangler.jsonc` 不写 `build.command` 以免重复构建）。
- 变量分两类（Workers Builds 不会把运行时变量传给构建）：
  - **构建变量（Settings → Build → Build variables and secrets）**：`VITE_AMAP_KEY`（构建时注入，会出现在前端，属公开信息）；可选 `VITE_AMAP_MAP_STYLE`（自定义地图样式分享链接或样式 ID）。
  - **运行时机密（Settings → Variables and Secrets）**：`AMAP_SECURITY_CODE`（Worker / Pages Function 在服务端读取，**不会进入构建产物**，勾选 secret 加密）。
  - 不要设置 `VITE_AMAP_SECURITY_CODE`（该变量只用于本地开发）。
  - SPA 回退由静态资源的 `not_found_handling: single-page-application` 处理，Workers 形态请勿提交 `public/_redirects`（会触发 `Invalid _redirects configuration` 无限循环校验失败）。旧版 Pages 入口需要该文件。
  - 控制台里手动加的运行时变量默认会在每次 `wrangler deploy` 时被删除（wrangler 以 `wrangler.jsonc` 为变量唯一来源）。仓库已设 `"keep_vars": true` 保留；更推荐把 `VITE_*` 放构建变量、把安全密钥放 Secret（Secret 不受影响）。

### 3. 高德控制台配置

- 为该 Key 配置域名白名单：`<项目名>.<子域>.workers.dev` / `<项目名>.pages.dev`，以及将来绑定的自定义域名。
- Key 与安全密钥必须来自同一应用。

### 4. 验证

- 打开部署地址，地图应正常渲染（不需要本地 `.env.local`）。
- 打开浏览器开发者工具 Network，确认 `/_AMapService/...` 请求由代理处理、带 `jscode`，且前端 JS 中不含安全密钥。
- 逐项验收：标记 / 侧栏 / 筛选 / 缩放 / 详情 / 移动端 / 定位降级提示。

### 5. 本地说明

- 本地开发仍使用 `.env.local` 的 `VITE_AMAP_KEY` + `VITE_AMAP_SECURITY_CODE`。
- `npm run build && npm run preview` 只验证静态资源；未配置密钥的生产构建会尝试同源 `/_AMapService` 代理，该代理只在 Cloudflare 上运行（可用 `npx wrangler dev` 本地模拟）。
- 部署清单见 [docs/阶段6部署步骤.md](docs/阶段6部署步骤.md)。


## 功能边界

V1 为只读地图：不做账号系统、在线编辑、图片上传、数据库、站内导航等。后续能力（定位、直线距离、高德跳转、Supabase 等）需按说明书阶段并在明确指令后再实现。

## 文档

- [Agent 实施说明书 V1](docs/外景取景参考地图_Agent实施说明书_V1.md)
- [第一阶段开发计划与可行性分析](docs/第一阶段开发计划与可行性分析.md)
- [阶段 1 实施报告](docs/阶段1实施报告.md)
- [阶段 2 实施报告](docs/阶段2实施报告.md)
- [阶段 3 实施报告](docs/阶段3实施报告.md)
- [阶段 4 实施报告](docs/阶段4实施报告.md)
- [阶段 5 实施报告](docs/阶段5实施报告.md)
- [阶段 6 部署步骤](docs/阶段6部署步骤.md)
