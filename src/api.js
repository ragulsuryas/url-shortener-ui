// Talks to link-service. Every function returns the JSON response, or throws an ApiError.

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8081'

export class ApiError extends Error {
  constructor(status, message, retryAfterSeconds = null) {
    super(message)
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

async function post(path, body, token) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Please try again.')
  }

  // Errors from the API are JSON with a "detail" message
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const retryAfter = Number(response.headers.get('Retry-After')) || null
    throw new ApiError(response.status, data?.detail ?? 'Something went wrong.', retryAfter)
  }
  return data
}

export const shorten = (longUrl, expiresAt, token) =>
  post('/api/v1/links', { longUrl, expiresAt }, token)

export const register = (email, password) => post('/api/v1/auth/register', { email, password })

export const login = (email, password) => post('/api/v1/auth/login', { email, password })
