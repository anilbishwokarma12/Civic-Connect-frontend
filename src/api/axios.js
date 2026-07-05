// Dummy axios — just a passthrough since all APIs are local now
// Kept for compatibility if you add a real backend later

// Dummy axios — just a passthrough since all APIs are local now
// Kept for compatibility if you add a real backend later

const api = {
  get: async (url, config = {}) => {
    console.log('[API Mock] GET', url)
    return { data: [] }
  },
  post: async (url, data, config = {}) => {
    console.log('[API Mock] POST', url)
    return { data: {} }
  },
  put: async (url, data, config = {}) => {
    console.log('[API Mock] PUT', url)
    return { data: {} }
  },
  delete: async (url, config = {}) => {
    console.log('[API Mock] DELETE', url)
    return { data: {} }
  }
}

// api/axios.js or a new mockData.js
const mockWorkers = [
  { _id: 'w1', name: 'Ramesh Kumar', status: 'available', phone: '9876543210', skills: ['electrical'] },
  { _id: 'w2', name: 'Suresh Yadav', status: 'busy', phone: '9876543211', skills: ['plumbing'] },
  // ...
]

export default api