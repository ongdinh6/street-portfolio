// Thin fetch wrapper around the Spring Boot BFF. Same-origin in prod, proxied by Vite in dev.
const BASE = import.meta.env.VITE_API_BASE ?? '/api/v1'

export class ApiError extends Error {
  constructor(status, problem) {
    super(problem?.detail || `Request failed with status ${status}`)
    this.status = status
    this.problem = problem
  }
}

export async function request(path, { method = 'GET', body, lang, signal, headers } = {}) {
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  const res = await fetch(`${BASE}${path}`, {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      ...(lang ? { 'Accept-Language': lang } : {}),
      ...headers,
    },
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  })
  const isJson = res.headers.get('content-type')?.includes('json')
  const data = isJson ? await res.json() : null
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export const api = {
  landing: (lang, signal) => request(`/landing?lang=${lang}`, { lang, signal }),
  photos: (lang, category, signal) =>
    request(`/photos?lang=${lang}${category ? `&category=${category}` : ''}`, { lang, signal }),
  sendContact: (payload) => request('/contact', { method: 'POST', body: payload }),
}
