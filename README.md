# 武汉外景取景参考地图

个人使用的武汉取景地点参考地图：在地图上浏览地点标记，查看每个地点的真实参考图片、取景标签与现场说明。只读展示，适合个人整理与小范围分享。

> 当前进度：阶段 0（技术骨架）、阶段 1（高德地图接入）、阶段 2（地点数据与标记）、阶段 3（地点详情与图片）已完成；搜索/筛选与部署按说明书阶段推进。真实地图显示需要配置高德 Key（见下文「高德 Key 配置」）。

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

地点数据位于 `public/data/locations.json`。当前内置 **3 条【示例】占位记录**（黄鹤楼、东湖听涛、汉口江滩），仅用于验证标记与数据链路：坐标为占位值、尚未核实，`images` 为空数组，正式使用前请替换为真实踩点资料。每条记录格式：

```json
{
  "id": "wuhan-001",
  "name": "地点名称",
  "coordinates": { "lat": 30.5928, "lng": 114.3055 },
  "description": "现场说明",
  "tags": ["日落逆光", "江景"],
  "images": [
    { "src": "/images/place-01.webp", "alt": "图片内容描述", "caption": "可选说明" }
  ]
}
```

约定：

- 坐标统一使用 **GCJ-02**（高德坐标系），数据中写作 `{ lat, lng }` 对象。
- 图片放入 `public/images/`，页面用 `/images/文件名.webp` 引用。
- `id` 全局唯一且稳定，不得使用数组下标。
- 正式使用前请用高德坐标拾取器核实坐标；不要虚构取景信息。
- 加载时会对每条记录做校验：无效记录会被跳过，页面顶部以警告条列出原因（例如缺少 `alt` 的图片会被忽略）。

## 部署到 Cloudflare Pages（阶段 6）

- Build command：`npm run build`
- Build output directory：`dist`
- 在 Cloudflare 控制台连接 GitHub 仓库并配置上述构建参数（具体界面以官方当前文档为准）。

## 功能边界

V1 为只读地图：不做账号系统、在线编辑、图片上传、数据库、站内导航等。后续能力（定位、直线距离、高德跳转、Supabase 等）需按说明书阶段并在明确指令后再实现。

## 文档

- [Agent 实施说明书 V1](docs/武汉外景取景参考地图_Agent实施说明书_V1.md)
- [第一阶段开发计划与可行性分析](docs/第一阶段开发计划与可行性分析.md)
- [阶段 1 实施报告](docs/阶段1实施报告.md)
- [阶段 2 实施报告](docs/阶段2实施报告.md)
- [阶段 3 实施报告](docs/阶段3实施报告.md)
