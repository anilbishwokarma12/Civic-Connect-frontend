// Dummy complaints API with local state

import { COMPLAINT_CATEGORIES } from '../utils/constants'

let DUMMY_COMPLAINTS = [
  {
    _id: 'c001', complaintId: 'CC-A1B2C3', title: 'Large pothole on MG Road',
    description: 'There is a very large pothole near the main bus stop on MG Road. It has been there for 2 weeks and causing accidents.',
    category: 'roads', priority: 'high', status: 'in_progress', isEmergency: false,
    location: { lat: 28.6139, lng: 77.2090, address: 'MG Road, Near Bus Stop, Block 4' },
    images: [], createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: { _id: 'worker_001', name: 'Rajan Kumar', phone: '+91 9876543212' },
    department: 'roads',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 7200000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Approved by admin', createdAt: new Date(Date.now() - 5400000).toISOString(), updatedBy: 'Anjali Verma' },
      { status: 'assigned', notes: 'Assigned to Rajan Kumar', createdAt: new Date(Date.now() - 3600000).toISOString(), updatedBy: 'Anjali Verma' },
      { status: 'in_progress', notes: 'Worker started repair', createdAt: new Date(Date.now() - 1800000).toISOString(), updatedBy: 'Rajan Kumar' }
    ]
  },
  {
    _id: 'c002', complaintId: 'CC-D4E5F6', title: 'Street light not working',
    description: 'Three street lights in Sector 15 Block B have been non-functional for over a week, making the area unsafe at night.',
    category: 'streetlights', priority: 'medium', status: 'approved', isEmergency: false,
    location: { lat: 28.6200, lng: 77.2150, address: 'Sector 15, Block B, Near Park' },
    images: [], createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: null,
    department: 'electricity',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Verified and approved', createdAt: new Date(Date.now() - 43200000).toISOString(), updatedBy: 'Anjali Verma' }
    ]
  },
  {
    _id: 'c003', complaintId: 'CC-G7H8I9', title: 'Water pipe burst emergency',
    description: 'Underground water pipe has burst near Gandhi Nagar school. Water is flooding the road and entering nearby homes.',
    category: 'water', priority: 'emergency', status: 'completed', isEmergency: true,
    location: { lat: 28.6300, lng: 77.2200, address: 'Gandhi Nagar, School Road' },
    images: [], createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: { _id: 'worker_001', name: 'Rajan Kumar', phone: '+91 9876543212' },
    department: 'water',
    timeline: [
      { status: 'pending', notes: 'Emergency complaint submitted', createdAt: new Date(Date.now() - 172800000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Emergency escalated', createdAt: new Date(Date.now() - 171000000).toISOString(), updatedBy: 'Anjali Verma' },
      { status: 'assigned', notes: 'Emergency team dispatched', createdAt: new Date(Date.now() - 170000000).toISOString(), updatedBy: 'Anjali Verma' },
      { status: 'in_progress', notes: 'Repair in progress', createdAt: new Date(Date.now() - 168000000).toISOString(), updatedBy: 'Rajan Kumar' },
      { status: 'completed', notes: 'Pipe repaired and road cleared', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedBy: 'Rajan Kumar' }
    ],
    feedback: { rating: 5, comment: 'Very fast response!' }
  },
  {
    _id: 'c004', complaintId: 'CC-J1K2L3', title: 'Garbage not collected for 5 days',
    description: 'The garbage collection truck has not visited our area for 5 days. Waste is piling up and causing health hazard.',
    category: 'sanitation', priority: 'high', status: 'pending', isEmergency: false,
    location: { lat: 28.6100, lng: 77.2050, address: 'Nehru Colony, Lane 3' },
    images: [], createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: null,
    department: 'sanitation',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 43200000).toISOString(), updatedBy: 'Rahul Sharma' }
    ]
  },
  {
    _id: 'c005', complaintId: 'CC-M4N5O6', title: 'Power outage in residential block',
    description: 'Complete power outage in Block C of Shanti Nagar since morning. 200+ households affected. Transformer issue.',
    category: 'electricity', priority: 'high', status: 'assigned', isEmergency: false,
    location: { lat: 28.6250, lng: 77.2100, address: 'Shanti Nagar, Block C' },
    images: [], createdAt: new Date(Date.now() - 21600000).toISOString(),
    updatedAt: new Date(Date.now() - 10800000).toISOString(),
    citizen: { _id: 'user_002', name: 'Priya Gupta' },
    assignedWorker: { _id: 'worker_001', name: 'Rajan Kumar', phone: '+91 9876543212' },
    department: 'electricity',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 21600000).toISOString(), updatedBy: 'Priya Gupta' },
      { status: 'approved', notes: 'Approved', createdAt: new Date(Date.now() - 18000000).toISOString(), updatedBy: 'Anjali Verma' },
      { status: 'assigned', notes: 'Assigned to electrician', createdAt: new Date(Date.now() - 10800000).toISOString(), updatedBy: 'Anjali Verma' }
    ]
  },
  // ── Water Department Unassigned ──
  {
    _id: 'c006', complaintId: 'CC-WATER-01', title: 'Water pipeline leakage in Sector 12',
    description: 'Water pipeline is leaking heavily in Sector 12 near the market area. Water is wasting and road is damaged.',
    category: 'water', priority: 'high', status: 'pending', isEmergency: false,
    location: { lat: 28.6350, lng: 77.2250, address: 'Sector 12, Market Area' },
    images: [], createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    citizen: { _id: 'user_003', name: 'Amit Patel' },
    assignedWorker: null,
    department: 'water',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 3600000).toISOString(), updatedBy: 'Amit Patel' }
    ]
  },
  {
    _id: 'c007', complaintId: 'CC-WATER-02', title: 'Water supply disrupted in Block D',
    description: 'No water supply in Block D of Green Valley Apartments since yesterday. Residents are facing severe water shortage.',
    category: 'water', priority: 'emergency', status: 'pending', isEmergency: true,
    location: { lat: 28.6400, lng: 77.2300, address: 'Green Valley Apartments, Block D' },
    images: [], createdAt: new Date(Date.now() - 1800000).toISOString(),
    updatedAt: new Date(Date.now() - 1800000).toISOString(),
    citizen: { _id: 'user_004', name: 'Sunita Devi' },
    assignedWorker: null,
    department: 'water',
    timeline: [
      { status: 'pending', notes: 'Emergency complaint submitted', createdAt: new Date(Date.now() - 1800000).toISOString(), updatedBy: 'Sunita Devi' }
    ]
  },
  // ── Drainage Department Unassigned ──
  {
    _id: 'c008', complaintId: 'CC-DRAIN-01', title: 'Sewage overflow on Main Road',
    description: 'Sewage drain is overflowing on Main Road near the bus stop. Bad smell and health hazard.',
    category: 'drainage', priority: 'high', status: 'pending', isEmergency: false,
    location: { lat: 28.6450, lng: 77.2350, address: 'Main Road, Near Bus Stop' },
    images: [], createdAt: new Date(Date.now() - 900000).toISOString(),
    updatedAt: new Date(Date.now() - 900000).toISOString(),
    citizen: { _id: 'user_005', name: 'Vikram Rao' },
    assignedWorker: null,
    department: 'drainage',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 900000).toISOString(), updatedBy: 'Vikram Rao' }
    ]
  },
  // ── Animals Department Unassigned ──
  {
    _id: 'c009', complaintId: 'CC-ANIMAL-01', title: 'Stray dogs attacking residents',
    description: 'A pack of stray dogs has been attacking residents in Model Town Phase 2. 2 residents were bitten last night. Need immediate action.',
    category: 'animals', priority: 'emergency', status: 'pending', isEmergency: true,
    location: { lat: 28.6500, lng: 77.2400, address: 'Model Town, Phase 2, Near Park' },
    images: [], createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 7200000).toISOString(),
    citizen: { _id: 'user_006', name: 'Meena Kumari' },
    assignedWorker: null,
    department: 'animals',
    timeline: [
      { status: 'pending', notes: 'Emergency complaint submitted', createdAt: new Date(Date.now() - 7200000).toISOString(), updatedBy: 'Meena Kumari' }
    ]
  },
  {
    _id: 'c010', complaintId: 'CC-ANIMAL-02', title: 'Rabid dog in residential area',
    description: 'A rabid dog has been spotted in Green Park Colony. It has been aggressive and chasing people. Risk of rabies outbreak.',
    category: 'animals', priority: 'emergency', status: 'pending', isEmergency: true,
    location: { lat: 28.6550, lng: 77.2450, address: 'Green Park Colony, Sector 3' },
    images: [], createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    citizen: { _id: 'user_007', name: 'Ravi Shankar' },
    assignedWorker: null,
    department: 'animals',
    timeline: [
      { status: 'pending', notes: 'Emergency complaint submitted', createdAt: new Date(Date.now() - 3600000).toISOString(), updatedBy: 'Ravi Shankar' }
    ]
  },
  {
    _id: 'c011', complaintId: 'CC-ANIMAL-03', title: 'Monkey menace in Sector 7',
    description: 'Monkeys are causing havoc in Sector 7. They enter houses, steal food, and have bitten 3 children in the last week.',
    category: 'animals', priority: 'high', status: 'pending', isEmergency: false,
    location: { lat: 28.6600, lng: 77.2500, address: 'Sector 7, Near Temple' },
    images: [], createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    citizen: { _id: 'user_008', name: 'Anita Singh' },
    assignedWorker: null,
    department: 'animals',
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedBy: 'Anita Singh' }
    ]
  }
]

let nextId = 12

export const complaintsAPI = {
  create: async (formData) => {
    await new Promise(r => setTimeout(r, 1000))
    const newComplaint = {
      _id: `c00${nextId++}`,
      complaintId: `CC-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
      title: formData.get ? formData.get('title') : formData.title,
      description: formData.get ? formData.get('description') : formData.description,
      category: formData.get ? formData.get('category') : formData.category,
      priority: formData.get ? formData.get('priority') : formData.priority,
      status: 'pending',
      isEmergency: formData.get ? formData.get('isEmergency') === 'true' : formData.isEmergency,
      location: formData.get ? JSON.parse(formData.get('location') || '{}') : formData.location,
      images: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      citizen: { _id: 'user_001', name: 'Rahul Sharma' },
      assignedWorker: null,
      department: formData.get ? formData.get('category') : formData.category,
      timeline: [{ status: 'pending', notes: 'Complaint submitted', createdAt: new Date().toISOString(), updatedBy: 'You' }]
    }
    DUMMY_COMPLAINTS.unshift(newComplaint)
    return { data: newComplaint }
  },

  getAll: async (params = {}) => {
    await new Promise(r => setTimeout(r, 500))
    let results = [...DUMMY_COMPLAINTS]
    if (params.status) results = results.filter(c => c.status === params.status)
    if (params.category) results = results.filter(c => c.category === params.category)
    if (params.priority) results = results.filter(c => c.priority === params.priority)
    if (params.my) results = results.filter(c => c.citizen?._id === 'user_001')
    const stats = {
      total: results.length,
      pending: results.filter(c => c.status === 'pending').length,
      completed: results.filter(c => c.status === 'completed').length
    }
    return { data: { complaints: results, total: results.length, stats } }
  },

  getById: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    const complaint = DUMMY_COMPLAINTS.find(c => c._id === id)
    if (!complaint) throw { response: { data: { message: 'Complaint not found' } } }
    return { data: complaint }
  },

  updateStatus: async (id, { status, notes }) => {
    await new Promise(r => setTimeout(r, 600))
    const idx = DUMMY_COMPLAINTS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    const updated = {
      ...DUMMY_COMPLAINTS[idx],
      status,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...DUMMY_COMPLAINTS[idx].timeline,
        { status, notes, createdAt: new Date().toISOString(), updatedBy: 'Admin' }
      ]
    }
    DUMMY_COMPLAINTS[idx] = updated
    return { data: updated }
  },

  assign: async (id, workerId) => {
    await new Promise(r => setTimeout(r, 600))
    const idx = DUMMY_COMPLAINTS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    
    // Find worker name (simplified - in real app would fetch from workers)
    const workerName = workerId === 'worker_001' ? 'Rajan Kumar' : 
                       workerId === 'worker_002' ? 'Suresh Yadav' : 
                       workerId === 'worker_003' ? 'Meena Patel' : 
                       workerId === 'worker_004' ? 'Vikram Patel' :
                       workerId === 'worker_005' ? 'Amit Singh' : 
                       workerId === 'worker_006' ? 'Ravi Kumar' : 'Worker'
    
    DUMMY_COMPLAINTS[idx] = {
      ...DUMMY_COMPLAINTS[idx],
      status: 'assigned',
      assignedWorker: { _id: workerId, name: workerName, phone: '+91 9876543212' },
      updatedAt: new Date().toISOString(),
      timeline: [
        ...DUMMY_COMPLAINTS[idx].timeline,
        { status: 'assigned', notes: `Assigned to ${workerName}`, createdAt: new Date().toISOString(), updatedBy: 'Admin' }
      ]
    }
    return { data: DUMMY_COMPLAINTS[idx] }
  },

  unassign: async (id) => {
    await new Promise(r => setTimeout(r, 500))
    const idx = DUMMY_COMPLAINTS.findIndex(c => c._id === id)
    if (idx === -1) throw new Error('Not found')
    
    DUMMY_COMPLAINTS[idx] = {
      ...DUMMY_COMPLAINTS[idx],
      status: 'pending',
      assignedWorker: null,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...DUMMY_COMPLAINTS[idx].timeline,
        { status: 'pending', notes: 'Unassigned from worker', createdAt: new Date().toISOString(), updatedBy: 'Admin' }
      ]
    }
    return { data: DUMMY_COMPLAINTS[idx] }
  },

  getMyComplaints: async (params = {}) => {
    await new Promise(r => setTimeout(r, 500))
    const results = DUMMY_COMPLAINTS.filter(c => c.citizen?._id === 'user_001')
    return { data: { complaints: results, total: results.length } }
  },

  getTimeline: async (id) => {
    await new Promise(r => setTimeout(r, 300))
    const complaint = DUMMY_COMPLAINTS.find(c => c._id === id)
    return { data: complaint?.timeline || [] }
  },

  addFeedback: async (id, { rating, feedback }) => {
    await new Promise(r => setTimeout(r, 500))
    const idx = DUMMY_COMPLAINTS.findIndex(c => c._id === id)
    if (idx !== -1) {
      DUMMY_COMPLAINTS[idx] = { ...DUMMY_COMPLAINTS[idx], feedback: { rating, comment: feedback } }
    }
    return { data: { success: true } }
  },

  detectDuplicates: async (data) => {
    await new Promise(r => setTimeout(r, 800))
    return { data: { isDuplicate: false, similarity: 0, similarComplaint: null } }
  },

  aiValidate: async (data) => {
    await new Promise(r => setTimeout(r, 1200))
    return { data: { isValid: true, confidence: 0.92, message: 'Valid civic complaint' } }
  },

  getStats: async () => {
    await new Promise(r => setTimeout(r, 400))
    return {
      data: {
        total: DUMMY_COMPLAINTS.length,
        pending: DUMMY_COMPLAINTS.filter(c => c.status === 'pending').length,
        inProgress: DUMMY_COMPLAINTS.filter(c => c.status === 'in_progress').length,
        completed: DUMMY_COMPLAINTS.filter(c => c.status === 'completed').length,
        emergency: DUMMY_COMPLAINTS.filter(c => c.isEmergency).length
      }
    }
  },

  exportData: async (format, params) => {
    await new Promise(r => setTimeout(r, 1000))
    const csvContent = [
      'ID,Title,Category,Priority,Status,Date',
      ...DUMMY_COMPLAINTS.map(c =>
        `${c.complaintId},"${c.title}",${c.category},${c.priority},${c.status},${c.createdAt}`
      )
    ].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    return { data: blob }
  },

  delete: async (id) => {
    await new Promise(r => setTimeout(r, 400))
    DUMMY_COMPLAINTS = DUMMY_COMPLAINTS.filter(c => c._id !== id)
    return { data: { success: true } }
  }
}