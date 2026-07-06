let DUMMY_ASSISTANCE = []

export const assistanceAPI = {
  getAll: async (params = {}) => {
    await new Promise(r => setTimeout(r, 500))
    let results = [...DUMMY_ASSISTANCE]
    if (params.workerId) {
      results = results.filter(r => r.workerId === params.workerId)
    }
    if (params.status) {
      results = results.filter(r => r.status === params.status)
    }
    return { data: results }
  },

  create: async (data) => {
    await new Promise(r => setTimeout(r, 600))
    const newRequest = {
      _id: `assist_${Date.now()}`,
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    DUMMY_ASSISTANCE.unshift(newRequest)
    return { data: newRequest }
  },

  update: async (id, data) => {
    await new Promise(r => setTimeout(r, 500))
    const idx = DUMMY_ASSISTANCE.findIndex(r => r._id === id)
    if (idx === -1) throw new Error('Not found')
    DUMMY_ASSISTANCE[idx] = {
      ...DUMMY_ASSISTANCE[idx],
      ...data,
      updatedAt: new Date().toISOString()
    }
    return { data: DUMMY_ASSISTANCE[idx] }
  }
}