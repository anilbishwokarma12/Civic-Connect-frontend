// Dummy citizens API
const DUMMY_CITIZENS = [
  {
    _id: 'cit_001',
    name: 'Rahul Sharma',
    citizenshipNo: '1234-5678-9012',
    email: 'rahul@example.com',
    phone: '+91 9876543210',
    address: 'MG Road, Block 4, Mumbai',
    province: 'Province 1',
    district: 'Kathmandu',
    municipality: 'Kathmandu Metro',
    ward: 4,
    gender: 'Male',
    dob: '1990-05-15',
    occupation: 'Software Engineer',
    status: 'verified',
    verified: true,
    rating: 4.5,
    complaints: [],
    warnings: [],
    notes: [
      { id: 'note_1', text: 'Frequently submits valid complaints. Good citizen.', createdAt: '2024-03-15T11:00:00Z', createdBy: 'Admin' }
    ],
    activity: [
      { type: 'registered', description: 'Account created', createdAt: '2024-01-15T10:30:00Z' },
      { type: 'verified', description: 'Citizenship verified', createdAt: '2024-01-20T09:00:00Z' },
    ],
    documents: [
      { id: 'doc_1', name: 'Citizenship Front', type: 'citizenship', url: '/docs/citizenship-front.jpg' },
    ],
    joinedAt: '2024-01-15',
    photo: 'https://ui-avatars.com/api/?name=Rahul+Sharma&background=6366f1&color=fff&size=60'
  },
  {
    _id: 'cit_002',
    name: 'Priya Gupta',
    citizenshipNo: '2345-6789-0123',
    email: 'priya@example.com',
    phone: '+91 9876543211',
    address: 'Sector 15, Block B, Delhi',
    province: 'Province 2',
    district: 'Lalitpur',
    municipality: 'Lalitpur Metro',
    ward: 7,
    gender: 'Female',
    dob: '1992-08-20',
    occupation: 'Teacher',
    status: 'pending',
    verified: false,
    rating: 0,
    complaints: [],
    warnings: [],
    notes: [],
    activity: [
      { type: 'registered', description: 'Account created', createdAt: '2024-02-01T14:00:00Z' },
    ],
    documents: [
      { id: 'doc_2', name: 'Citizenship Front', type: 'citizenship', url: '/docs/citizenship-front.jpg' },
      { id: 'doc_3', name: 'Citizenship Back', type: 'citizenship', url: '/docs/citizenship-back.jpg' },
    ],
    joinedAt: '2024-02-01',
    photo: 'https://ui-avatars.com/api/?name=Priya+Gupta&background=8b5cf6&color=fff&size=60'
  },
  {
    _id: 'cit_003',
    name: 'Amit Patel',
    citizenshipNo: '3456-7890-1234',
    email: 'amit@example.com',
    phone: '+91 9876543212',
    address: 'Nehru Colony, Lane 3, Pune',
    province: 'Province 3',
    district: 'Bhaktapur',
    municipality: 'Bhaktapur Metro',
    ward: 2,
    gender: 'Male',
    dob: '1988-11-10',
    occupation: 'Business Owner',
    status: 'suspended',
    verified: true,
    rating: 3.0,
    complaints: [],
    warnings: [
      { id: 'warn_1', reason: 'Spam complaints', issuedAt: '2024-05-20T10:00:00Z', issuedBy: 'Admin' },
    ],
    notes: [],
    activity: [
      { type: 'registered', description: 'Account created', createdAt: '2024-03-01T09:00:00Z' },
      { type: 'verified', description: 'Citizenship verified', createdAt: '2024-03-05T10:00:00Z' },
      { type: 'warning', description: 'Warning: Spam complaints', createdAt: '2024-05-20T10:00:00Z' },
      { type: 'suspended', description: 'Account suspended', createdAt: '2024-06-15T15:00:00Z' },
    ],
    documents: [
      { id: 'doc_4', name: 'Citizenship Front', type: 'citizenship', url: '/docs/citizenship-front.jpg' },
    ],
    joinedAt: '2024-03-01',
    photo: 'https://ui-avatars.com/api/?name=Amit+Patel&background=10b981&color=fff&size=60'
  },
]

let nextId = 10

export const citizensAPI = {
  getAll: async (params = {}) => {
    await new Promise(r => setTimeout(r, 500))
    let results = [...DUMMY_CITIZENS]
    
    if (params.search) {
      const s = params.search.toLowerCase()
      results = results.filter(c => 
        c.name?.toLowerCase().includes(s) ||
        c.email?.toLowerCase().includes(s) ||
        c.citizenshipNo?.toLowerCase().includes(s) ||
        c.phone?.includes(s)
      )
    }
    
    if (params.status) {
      results = results.filter(c => c.status === params.status)
    }
    
    const stats = {
      total: DUMMY_CITIZENS.length,
      verified: DUMMY_CITIZENS.filter(c => c.verified === true).length,
      pending: DUMMY_CITIZENS.filter(c => c.status === 'pending').length,
      blocked: DUMMY_CITIZENS.filter(c => c.status === 'blocked' || c.status === 'suspended').length,
      newToday: DUMMY_CITIZENS.filter(c => {
        const today = new Date()
        const created = new Date(c.joinedAt)
        return created.toDateString() === today.toDateString()
      }).length,
      newThisWeek: DUMMY_CITIZENS.filter(c => {
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return new Date(c.joinedAt) > weekAgo
      }).length
    }
    
    return { data: { citizens: results, total: results.length, stats } }
  },

  getById: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    const citizen = DUMMY_CITIZENS.find(c => c._id === id)
    if (!citizen) throw { response: { data: { message: 'Citizen not found' } } }
    return { data: citizen }
  },

  create: async (data) => {
    await new Promise(r => setTimeout(r, 800))
    const newCitizen = {
      _id: `cit_${nextId++}`,
      ...data,
      verified: false,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      complaints: [],
      warnings: [],
      notes: [],
      activity: [
        { type: 'registered', description: 'Account created', createdAt: new Date().toISOString() }
      ]
    }
    DUMMY_CITIZENS.unshift(newCitizen)
    return { data: newCitizen }
  },

  update: async (id, data) => {
    await new Promise(r => setTimeout(r, 600))
    const idx = DUMMY_CITIZENS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    DUMMY_CITIZENS[idx] = { ...DUMMY_CITIZENS[idx], ...data, updatedAt: new Date().toISOString() }
    return { data: DUMMY_CITIZENS[idx] }
  },

  verify: async (id, { status, notes }) => {
    await new Promise(r => setTimeout(r, 600))
    const idx = DUMMY_CITIZENS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    DUMMY_CITIZENS[idx] = {
      ...DUMMY_CITIZENS[idx],
      verified: status === 'approved',
      status: status === 'approved' ? 'verified' : 'rejected',
      verificationNotes: notes,
      verifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      activity: [
        ...DUMMY_CITIZENS[idx].activity,
        { 
          type: status === 'approved' ? 'verified' : 'rejected',
          description: `Citizenship ${status === 'approved' ? 'approved' : 'rejected'}: ${notes || 'No notes'}`,
          createdAt: new Date().toISOString()
        }
      ]
    }
    return { data: DUMMY_CITIZENS[idx] }
  },

  suspend: async (id, { reason, duration }) => {
    await new Promise(r => setTimeout(r, 500))
    const idx = DUMMY_CITIZENS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    DUMMY_CITIZENS[idx] = {
      ...DUMMY_CITIZENS[idx],
      status: 'suspended',
      suspension: { reason, duration, suspendedAt: new Date().toISOString() },
      updatedAt: new Date().toISOString(),
      activity: [
        ...DUMMY_CITIZENS[idx].activity,
        { 
          type: 'suspended',
          description: `Suspended: ${reason}`,
          createdAt: new Date().toISOString()
        }
      ]
    }
    return { data: DUMMY_CITIZENS[idx] }
  },

  delete: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    const idx = DUMMY_CITIZENS.findIndex(c => c._id === id)
    if (idx !== -1) {
      DUMMY_CITIZENS.splice(idx, 1)
    }
    return { data: { success: true } }
  },

  sendWarning: async (id, { reason }) => {
    await new Promise(r => setTimeout(r, 500))
    const idx = DUMMY_CITIZENS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    const warning = {
      id: `warn_${Date.now()}`,
      reason,
      issuedAt: new Date().toISOString(),
      issuedBy: 'Admin'
    }
    DUMMY_CITIZENS[idx] = {
      ...DUMMY_CITIZENS[idx],
      warnings: [...(DUMMY_CITIZENS[idx].warnings || []), warning],
      updatedAt: new Date().toISOString(),
      activity: [
        ...DUMMY_CITIZENS[idx].activity,
        { 
          type: 'warning',
          description: `Warning issued: ${reason}`,
          createdAt: new Date().toISOString()
        }
      ]
    }
    return { data: DUMMY_CITIZENS[idx] }
  },

  addNote: async (id, { note }) => {
    await new Promise(r => setTimeout(r, 400))
    const idx = DUMMY_CITIZENS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    const newNote = {
      id: `note_${Date.now()}`,
      text: note,
      createdAt: new Date().toISOString(),
      createdBy: 'Admin'
    }
    DUMMY_CITIZENS[idx] = {
      ...DUMMY_CITIZENS[idx],
      notes: [...(DUMMY_CITIZENS[idx].notes || []), newNote],
      updatedAt: new Date().toISOString()
    }
    return { data: DUMMY_CITIZENS[idx] }
  },

  getComplaints: async (id) => {
    await new Promise(r => setTimeout(r, 300))
    const citizen = DUMMY_CITIZENS.find(c => c._id === id)
    return { data: citizen?.complaints || [] }
  },

  getActivity: async (id) => {
    await new Promise(r => setTimeout(r, 300))
    const citizen = DUMMY_CITIZENS.find(c => c._id === id)
    return { data: citizen?.activity || [] }
  }
}