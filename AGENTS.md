# AGENTS.md — 项目长期约束

本文件记录后续 Coding Agent 必须遵守的最低约束。完整背景与验收标准见 [docs/外景取景参考地图_Agent实施说明书_V1.md](docs/外景取景参考地图_Agent实施说明书_V1.md)。

## 项目边界

- V1 只读：地图 + 地点标记 + 详情 + 搜索/标签筛选。不做账号、在线编辑、上传、数据库、后端 API、站内导航。
- 未获明确指令不得实现 V1.5（定位、直线距离、高德跳转）与 V3（Supabase、多端编辑等）。
- 不虚构地点坐标、图片、取景信息、Key 或部署结果；缺少用户输入时使用清晰占位，并在报告中说明。

## 技术栈锁定

- React + TypeScript + Vite + Tailwind CSS + 高德 JS API 2.0（`@amap/amap-jsapi-loader`）+ 静态 JSON + Cloudflare Pages。
- 不引入 Redux / MobX / Zustand、数据库、后端 API、Docker、UI 组件大合集。
- 引入新依赖前先确认原生能力或现有依赖无法满足；依赖必须写入 `package.json` 与锁文件。

## 地图与坐标

- 地点坐标统一 GCJ-02，数据用 `{ lat, lng }` 对象；仅在高德 API 边界处转换为 `[lng, lat]`。
- 地图实例只在 `MapView` 挂载后创建，组件卸载时销毁实例与监听器；普通 React 重渲染不得重建地图。
- SDK 加载统一走 `src/lib/amap/loadAMap.ts` 单例；安全密钥/代理配置必须在首次加载前设置（`window._AMapSecurityConfig`）。
- 不下载、缓存、拼接高德瓦片；不使用 Leaflet + 高德瓦片混合方案。

## 数据与安全

- 地点数据唯一来源为 `public/data/locations.json`，组件内不得硬编码地点资料。
- `public/` 下所有内容视为公开资源，不得放入密钥或私人资料。
- `.env.local` 与真实密钥禁止提交；安全密钥禁止进入生产构建产物（生产必须走服务端代理）。

## 质量门禁

- 每个阶段验收通过后再进入下一阶段；每阶段必须运行 `npm run build`。
- 禁止大面积 `any` 与 `@ts-ignore` 规避类型问题；不留调试代码、测试假数据与生产环境 `console.log`。
- 每个阶段验收后创建一次清晰 commit（`feat:` / `fix:` / `chore:`）。

## 通用化说明（2026-12-03）

- 产品不再局限于武汉：默认城市由定位结果决定，未授权定位时回退到默认视野（当前示例数据位于武汉）。
- 去掉「武汉」品牌字眼时不得改变 V1 只读边界；示例数据/示例坐标仍需明确标注「示例」，不得虚构真实资料。
