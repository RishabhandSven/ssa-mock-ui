export type DataMode = 'mock' | 'api'

export interface ApiMeta {
  correlationId: string
  timestamp: string
  pagination?: { page: number; pageSize: number; total: number }
}

export interface ApiSuccess<T> {
  success: true
  data: T
  meta: ApiMeta
}

export interface ApiErrorEnvelope {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
  meta: ApiMeta
}

export type ApiResponse<T> = ApiSuccess<T> | ApiErrorEnvelope

export class ApiClientError extends Error {
  code: string
  status: number
  correlationId: string

  constructor(code: string, message: string, status: number, correlationId: string) {
    super(message)
    this.name = 'ApiClientError'
    this.code = code
    this.status = status
    this.correlationId = correlationId
  }
}

export const DATA_MODE: DataMode =
  (import.meta.env.VITE_DATA_MODE as DataMode | undefined) === 'api' ? 'api' : 'mock'

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api'

const generateCorrelationId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `ssa-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { token?: string; idempotencyKey?: string } = {},
): Promise<ApiSuccess<T>> {
  const correlationId = generateCorrelationId()
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  headers.set('X-Correlation-ID', correlationId)
  if (options.token) headers.set('Authorization', `Bearer ${options.token}`)
  if (options.idempotencyKey) headers.set('Idempotency-Key', options.idempotencyKey)

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const body = (await res.json()) as ApiResponse<T>

  if (!res.ok || !body.success) {
    const errCode = !body.success ? body.error.code : 'HTTP_ERROR'
    const errMsg =
      errCode === 'USER_NOT_FOUND'
        ? 'Your account is not provisioned in Subhanu Skill Academy. Contact a Program Manager.'
        : !body.success
          ? body.error.message
          : `Request failed with status ${res.status}`
    throw new ApiClientError(errCode, errMsg, res.status, body.meta?.correlationId ?? correlationId)
  }

  return body
}
