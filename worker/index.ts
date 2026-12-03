import { proxyAmapRequest } from './amapProxy.ts'

/**
 * Cloudflare Workers 入口（新版控制台「连接到 Git」部署方式使用）。
 *
 * - /_AMapService/* 走高德服务代理（安全密钥只在服务端读取）；
 * - 其余请求交给静态资源绑定 ASSETS（Vite 构建产物 dist/）。
 *
 * 若使用 Cloudflare Pages（旧版入口），则由 functions/_AMapService/[[path]].ts 承担同样的职责。
 */
interface Env {
  AMAP_SECURITY_CODE?: string
  ASSETS: { fetch: (request: Request) => Promise<Response> }
}

const PROXY_PREFIX = '/_AMapService'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    if (url.pathname === PROXY_PREFIX || url.pathname.startsWith(`${PROXY_PREFIX}/`)) {
      return proxyAmapRequest(request, env.AMAP_SECURITY_CODE)
    }
    return env.ASSETS.fetch(request)
  },
}
