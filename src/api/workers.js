// Dummy workers API with local state

let DUMMY_WORKERS = [
  {
    _id: 'worker_001', name: 'Rajan Kumar', phone: '+91 9876543212',
    email: 'rajan.kumar@civic.local', status: 'available',
    skills: ['electrical', 'streetlights'], rating: 4.6, completedTasks: 24,
    joinedAt: new Date(Date.now() - 15552000000).toISOString(),
  },
  {
    _id: 'worker_002', name: 'Suresh Yadav', phone: '+91 9876543213',
    email: 'suresh.yadav@civic.local', status: 'busy',
    skills: ['plumbing', 'water'], rating: 4.3, completedTasks: 18,
    joinedAt: new Date(Date.now() - 10368000000).toISOString(),
  },
  {
    _id: 'worker_003', name: 'Amit Singh', phone: '+91 9876543214',
    email: 'amit.singh@civic.local', status: 'available',
    skills: ['roads', 'drainage'], rating: 4.8, completedTasks: 31,
    joinedAt: new Date(Date.now() - 20736000000).toISOString(),
  },
  {
    _id: 'worker_004', name: 'Vikram Patel', phone: '+91 9876543215',
    email: 'vikram.patel@civic.local', status: 'offline',
    skills: ['sanitation', 'parks'], rating: 4.1, completedTasks: 12,
    joinedAt: new Date(Date.now() - 5184000000).toISOString(),
  },
]

let nextId = 5

export const workersAPI = {
  getAll: async (params = {}) => {
    await new Promise(r => setTimeout(r, 500))
    let results = [...DUMMY_WORKERS]
    if (params?.status) results = results.filter(w => w.status === params.status)
    return { data: results }
  },

  getById: async (id) => {
    await new Promise(r => setTimeout(r, 300))
    const worker = DUMMY_WORKERS.find(w => w._id === id)
    if (!worker) throw { response: { data: { message: 'Worker not found' } } }
    return { data: worker }
  },

  create: async (data) => {
    await new Promise(r => setTimeout(r, 600))
    const newWorker = {
      _id: `worker_00${nextId++}`,
      status: 'available',
      rating: 0,
      completedTasks: 0,
      joinedAt: new Date().toISOString(),
      ...data,
    }
    DUMMY_WORKERS.unshift(newWorker)
    return { data: newWorker }
  },

  update: async (id, data) => {
    await new Promise(r => setTimeout(r, 500))
    const idx = DUMMY_WORKERS.findIndex(w => w._id === id)
    if (idx === -1) throw new Error('Worker not found')
    DUMMY_WORKERS[idx] = { ...DUMMY_WORKERS[idx], ...data }
    return { data: DUMMY_WORKERS[idx] }
  },

  delete: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    DUMMY_WORKERS = DUMMY_WORKERS.filter(w => w._id !== id)
    return { data: { success: true } }
  },

  getAssignedTasks: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    return { data: [] }
  },

  updateTaskStatus: async (taskId, data) => {
    await new Promise(r => setTimeout(r, 500))
    return { data: { success: true, taskId, ...data } }
  },

  uploadProof: async (taskId, data) => {
    await new Promise(r => setTimeout(r, 800))
    return { data: { success: true, taskId } }
  },

  getPerformance: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    const worker = DUMMY_WORKERS.find(w => w._id === id)
    return {
      data: {
        completedTasks: worker?.completedTasks || 0,
        rating: worker?.rating || 0,
        avgResolutionTime: '2.3 days',
      }
    }
  },

  getAvailability: async () => {
    await new Promise(r => setTimeout(r, 300))
    return { data: DUMMY_WORKERS.filter(w => w.status === 'available') }
  },
}