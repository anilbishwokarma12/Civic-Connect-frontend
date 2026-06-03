// Dummy axios — just a passthrough since all APIs are local now
// Kept for compatibility if you add a real backend later

const api = {
  get: async (url, config = {}) => {
    console.log('[API Mock] GET', url)
    return { data: null }
  },
  post: async (url, data, config = {}) => {
    console.log('[API Mock] POST', url)
    return { data: null }
  },
  put: async (url, data, config = {}) => {
    console.log('[API Mock] PUT', url)
    return { data: null }
  },
  delete: async (url, config = {}) => {
    console.log('[API Mock] DELETE', url)
    return { data: null }
  }
}

export default api