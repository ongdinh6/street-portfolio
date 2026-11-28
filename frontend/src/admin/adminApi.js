import { request } from '../api/client'

export const TOKEN_KEY = 'portfolio.admin.token'

/** Dashboard endpoints; every call carries the admin password as a bearer token. */
export function createAdminApi(token) {
  const headers = { Authorization: `Bearer ${token}` }
  return {
    session: () => request('/admin/session', { headers }),
    content: () => request('/admin/content', { headers }),
    preview: (content, lang) => request(`/admin/preview?lang=${lang}`, { method: 'POST', body: content, headers }),
    save: (version, content) => request('/admin/content', { method: 'PUT', body: { version, content }, headers }),
    upload: (file) => {
      const form = new FormData()
      form.append('file', file)
      return request('/admin/uploads', { method: 'POST', body: form, headers })
    },
  }
}
