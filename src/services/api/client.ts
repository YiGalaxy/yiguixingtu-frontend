export interface ApiErrorBody {
  code: string
  message: string
  traceId: string
  data?: unknown
}

export interface ApiEnvelope<T> {
  code: string
  message: string
  data: T
  traceId: string
}

export class ApiError extends Error {
  public constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly traceId: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

let csrfToken: string | undefined
let csrfRequest: Promise<string> | undefined

async function readCsrfToken(): Promise<string> {
  if (csrfToken) return csrfToken
  if (!csrfRequest) {
    csrfRequest = fetch('/api/admin/auth/csrf', {
      credentials: 'same-origin',
      headers: { Accept: 'application/json' },
    })
      .then(async (response) => {
        const envelope = (await response.json()) as ApiEnvelope<{ token: string }>
        if (!response.ok || !envelope.data?.token) {
          throw new ApiError(response.status, envelope.code || 'CSRF_INIT_FAILED', envelope.message || '无法初始化安全令牌', envelope.traceId || '')
        }
        csrfToken = envelope.data.token
        return csrfToken
      })
      .finally(() => { csrfRequest = undefined })
  }
  return csrfRequest
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) headers.set('X-XSRF-TOKEN', await readCsrfToken())

  const response = await fetch(path, { ...init, method, headers, credentials: 'same-origin' })
  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | ApiErrorBody | null
  if (!response.ok) {
    const error = body as ApiErrorBody | null
    throw new ApiError(response.status, error?.code || 'HTTP_ERROR', error?.message || '请求失败，请稍后重试。', error?.traceId || '')
  }
  if (!body || !('data' in body)) throw new ApiError(response.status, 'INVALID_RESPONSE', '服务端返回格式无效。', '')
  return body.data as T
}

export function clearCsrfToken(): void {
  csrfToken = undefined
}
