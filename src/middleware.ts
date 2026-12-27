import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getSessionFromRequest } from '@/lib/admin-auth'

const PUBLIC_ADMIN_PATHS = ['/admin']
const isDev = process.env.NODE_ENV === 'development'

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) {
    return pathname.slice(0, -1)
  }
  return pathname
}

async function proxyAdminApi(request: NextRequest): Promise<NextResponse> {
  const adminPort = process.env.ADMIN_API_PORT || '3008'
  const targetUrl = new URL(
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
    `http://127.0.0.1:${adminPort}`
  )

  const headers = new Headers(request.headers)
  headers.delete('host')

  const hasBody = !['GET', 'HEAD'].includes(request.method)
  const body = hasBody ? await request.arrayBuffer() : undefined

  const response = await fetch(targetUrl, {
    method: request.method,
    headers,
    body,
  })

  return new NextResponse(response.body, {
    status: response.status,
    headers: response.headers,
  })
}

export async function middleware(request: NextRequest) {
  const pathname = normalizePathname(request.nextUrl.pathname)

  const isAdminPage = pathname.startsWith('/admin')
  const isAdminApi = pathname.startsWith('/api/admin')
  const isPublicAdmin = PUBLIC_ADMIN_PATHS.includes(pathname)
  const isLoginApi = pathname === '/api/admin/login'

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next()
  }

  if (isAdminApi && isDev) {
    if (!isLoginApi) {
      const session = await getSessionFromRequest(request)
      if (!session?.authenticated) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
    }
    return proxyAdminApi(request)
  }

  if (isPublicAdmin || isLoginApi) {
    return NextResponse.next()
  }

  const session = await getSessionFromRequest(request)
  if (session?.authenticated) {
    return NextResponse.next()
  }

  if (isAdminApi) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const loginUrl = new URL('/admin', request.url)
  loginUrl.searchParams.set('from', pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
