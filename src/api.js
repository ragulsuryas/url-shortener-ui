// Talks to link-service. Every function returns the JSON response, or throws an ApiError.

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8081'

export class ApiError extends Error {
  constructor(status, message, retryAfterSeconds = null) {
    super(message)
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

async function request(method, path, body, token) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Please try again.')
  }

  // Errors from the API are JSON with a "detail" message. A successful delete has no body at all.
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const retryAfter = Number(response.headers.get('Retry-After')) || null
    throw new ApiError(response.status, data?.detail ?? 'Something went wrong.', retryAfter)
  }
  return data
}

export const shorten = (longUrl, expiresAt, token) =>
  request('POST', '/api/v1/links', { longUrl, expiresAt }, token)

export const register = (email, password) => request('POST', '/api/v1/auth/register', { email, password })

export const login = (email, password) => request('POST', '/api/v1/auth/login', { email, password })

// One page of the signed-in user's own links, newest first. Pages start at 0.
export const listLinks = (token, page, size) =>
  request('GET', `/api/v1/links?page=${page}&size=${size}`, null, token)

export const deleteLink = (token, code) => request('DELETE', `/api/v1/links/${code}`, null, token)
