/**
 * 高德地图服务代理（Cloudflare Pages Function）。
 *
 * 生产环境不把安全密钥写进前端产物：浏览器在加载 SDK 前设置
 *   window._AMapSecurityConfig = { serviceHost: 'https://<域名>/_AMapService' }
 * 高德 SDK 会把服务请求发到这里，本函数在查询串追加 jscode（安全密钥）
 * 后转发到 https://restapi.amap.com，密钥只存在于 Cloudflare 环境变量
 * AMAP_SECURITY_CODE 中，不会出现在构建产物与仓库里。
 *
 * 本地开发不需要本函数：开发环境用 .env.local 的 VITE_AMAP_SECURITY_CODE 明文方式。
 */
interface ProxyEnv {
  /** 高德 Web 端（JS API）安全密钥，在 Cloudflare Pages → Settings → Environment variables 中配置。 */
  AMAP_SECURITY_CODE?: string
}

interface ProxyContext {
  request: Request
  env: ProxyEnv
}

const AMAP_UPSTREAM = 'https://restapi.amap.com'

const FORWARDED_REQUEST_HEADERS = ['content-type', 'accept']

export async function onRequest(context: ProxyContext): Promise<Response> {
  const { request, env } = context
  const method = request.method.toUpperCase()

  if (method !== 'GET' && method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const securityCode = env.AMAP_SECURITY_CODE?.trim()
  if (!securityCode) {
    return new Response('Missing AMAP_SECURITY_CODE environment variable', { status: 500 })
  }

  const incoming = new URL(request.url)
  const path = incoming.pathname.replace(/^\/_AMapService/, '') || '/'
  const target = new URL(`${AMAP_UPSTREAM}${path}`)
  target.search = incoming.search
  target.searchParams.set('jscode', securityCode)

  const headers = new Headers()
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  const body = method === 'POST' ? await request.arrayBuffer() : undefined

  try {
    const upstream = await fetch(target.toString(), { method, headers, body })
    const responseHeaders = new Headers(upstream.headers)
    // 代理层不缓存：安全密钥与数据正确性优先，地图 SDK 自身会缓存瓦片。
    responseHeaders.set('cache-control', 'no-store')
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders })
  } catch {
    return new Response('Upstream request failed', { status: 502 })
  }
}
