/**
 * 高德地图服务代理（Cloudflare Pages Function 与 Workers 共用的实现）。
 *
 * 生产环境不把安全密钥写进前端产物：浏览器在加载 SDK 前设置
 *   window._AMapSecurityConfig = { serviceHost: 'https://<域名>/_AMapService' }
 * 高德 SDK 会把服务请求发到这里，本模块在查询串追加 jscode（安全密钥）
 * 后转发到 https://restapi.amap.com，密钥只存在于 Cloudflare 环境变量
 * AMAP_SECURITY_CODE 中，不会出现在构建产物与仓库里。
 *
 * 本地开发不需要本模块：开发环境用 .env.local 的 VITE_AMAP_SECURITY_CODE 明文方式。
 */
const AMAP_UPSTREAM = 'https://restapi.amap.com'
const PROXY_PREFIX = '/_AMapService'
const FORWARDED_REQUEST_HEADERS = ['content-type', 'accept']

export async function proxyAmapRequest(
  request: Request,
  securityCode: string | undefined,
): Promise<Response> {
  const method = request.method.toUpperCase()

  if (method !== 'GET' && method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  const trimmedCode = securityCode?.trim()
  if (!trimmedCode) {
    return new Response('Missing AMAP_SECURITY_CODE environment variable', { status: 500 })
  }

  const incoming = new URL(request.url)
  const path = incoming.pathname.replace(new RegExp(`^${PROXY_PREFIX}`), '') || '/'
  const target = new URL(`${AMAP_UPSTREAM}${path}`)
  target.search = incoming.search
  target.searchParams.set('jscode', trimmedCode)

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
