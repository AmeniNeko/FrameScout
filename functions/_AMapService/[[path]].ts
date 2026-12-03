import { proxyAmapRequest } from '../../worker/amapProxy.ts'

/**
 * 高德地图服务代理（Cloudflare Pages Function 版本）。
 *
 * 完整逻辑见 worker/amapProxy.ts。生产环境不把安全密钥写进前端产物，
 * 代理在服务端把 AMAP_SECURITY_CODE 以 jscode 形式附加到高德 REST 请求。
 *
 * 本地开发不需要本函数：开发环境用 .env.local 的 VITE_AMAP_SECURITY_CODE 明文方式。
 */
interface ProxyEnv {
  /** 高德 Web 端（JS API）安全密钥，在 Cloudflare 项目环境变量中配置。 */
  AMAP_SECURITY_CODE?: string
}

interface ProxyContext {
  request: Request
  env: ProxyEnv
}

export async function onRequest(context: ProxyContext): Promise<Response> {
  return proxyAmapRequest(context.request, context.env.AMAP_SECURITY_CODE)
}
