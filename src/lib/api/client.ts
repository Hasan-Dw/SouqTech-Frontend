import { useAuthStore } from '../../store/useAuthStore'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000'
const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 15_000)

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(message: string, status = 0, code = 'API_ERROR', details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

interface Envelope<T> {
  success?: boolean
  data?: T
  message?: string | string[]
  timestamp?: string
  // Paginated lists keep fields flat alongside `data`
  total?: number
  page?: number
  limit?: number
  totalPages?: number
}

export interface Paginated<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

function isEnvelope(body: unknown): body is Envelope<unknown> {
  return typeof body === 'object' && body !== null && 'success' in body
}

export function getToken(): string | null {
  return useAuthStore.getState().token
}

export function setSession(token: string | null) {
  useAuthStore.getState().setToken(token)
}

export async function request<T>(
  path: string,
  init?: RequestInit & { auth?: boolean },
): Promise<T> {
  const { auth = false, headers, ...rest } = init ?? {}
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS)

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
    ...(headers as Record<string, string> | undefined),
  }
  const token = auth ? getToken() : null
  if (token) finalHeaders.Authorization = `Bearer ${token}`

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      signal: controller.signal,
    })

    const text = await response.text()
    let body: unknown = null
    try {
      body = text ? JSON.parse(text) : null
    } catch {
      body = null
    }

    if (!response.ok) {
      const envelope = isEnvelope(body) ? body : null
      const rawMessage = envelope?.message
      const message = Array.isArray(rawMessage)
        ? rawMessage.join(', ')
        : typeof rawMessage === 'string'
          ? rawMessage
          : `Request failed with status ${response.status}`
      throw new ApiError(
        message,
        response.status,
        response.status === 401
          ? 'UNAUTHORIZED'
          : response.status === 403
            ? 'FORBIDDEN'
            : response.status === 404
              ? 'NOT_FOUND'
              : response.status === 409
                ? 'CONFLICT'
                : 'REQUEST_FAILED',
        envelope?.message,
      )
    }

    if (isEnvelope(body)) {
      // Paginated list: flat fields live next to `data`
      if (
        Array.isArray(body.data) &&
        typeof body.total === 'number' &&
        typeof body.page === 'number'
      ) {
        return {
          data: body.data as T extends Paginated<infer U> ? U[] : never,
          total: body.total,
          page: body.page,
          limit: body.limit ?? body.data.length,
          totalPages: body.totalPages ?? 1,
        } as T
      }
      return (body.data ?? body) as T
    }
    return body as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('The request timed out. Please try again.', 408, 'TIMEOUT')
    }
    throw new ApiError(
      'Could not reach the SouqTech API. Check that the backend is running.',
      0,
      'NETWORK_ERROR',
    )
  } finally {
    clearTimeout(timeout)
  }
}

export const apiConfig = {
  baseUrl: API_BASE_URL,
  timeoutMs: API_TIMEOUT_MS,
}
