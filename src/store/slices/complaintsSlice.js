// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
// import { complaintsAPI } from '../../api/complaints'

// export const fetchComplaints = createAsyncThunk('complaints/fetchAll', async (params, { rejectWithValue }) => {
//   try { const res = await complaintsAPI.getAll(params); return res.data }
//   catch (err) { return rejectWithValue(err.response?.data?.message) }
// })

// export const submitComplaint = createAsyncThunk('complaints/submit', async (data, { rejectWithValue }) => {
//   try { const res = await complaintsAPI.create(data); return res.data }
//   catch (err) { return rejectWithValue(err.response?.data?.message) }
// })

// export const updateComplaintStatus = createAsyncThunk('complaints/updateStatus', async ({ id, status, notes }, { rejectWithValue }) => {
//   try { const res = await complaintsAPI.updateStatus(id, { status, notes }); return res.data }
//   catch (err) { return rejectWithValue(err.response?.data?.message) }
// })

// const complaintsSlice = createSlice({
//   name: 'complaints',
//   initialState: {
//     list: [], selected: null, loading: false, error: null,
//     filters: { status: '', category: '', priority: '', search: '', page: 1 },
//     totalCount: 0, stats: {}
//   },
//   reducers: {
//     setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload } },
//     setSelected: (state, action) => { state.selected = action.payload },
//     addRealtimeComplaint: (state, action) => { state.list.unshift(action.payload) },
//     updateRealtimeComplaint: (state, action) => {
//       const idx = state.list.findIndex(c => c._id === action.payload._id)
//       if (idx !== -1) state.list[idx] = action.payload
//     },
//     clearComplaints: (state) => { state.list = []; state.selected = null }
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchComplaints.pending, (state) => { state.loading = true })
//       .addCase(fetchComplaints.fulfilled, (state, action) => {
//         state.loading = false
//         state.list = action.payload.complaints || []
//         state.totalCount = action.payload.total || 0
//         state.stats = action.payload.stats || {}
//       })
//       .addCase(fetchComplaints.rejected, (state, action) => {
//         state.loading = false; state.error = action.payload
//       })
//       .addCase(submitComplaint.fulfilled, (state, action) => {
//         state.list.unshift(action.payload)
//       })
//       .addCase(updateComplaintStatus.fulfilled, (state, action) => {
//         const idx = state.list.findIndex(c => c._id === action.payload._id)
//         if (idx !== -1) state.list[idx] = action.payload
//         if (state.selected?._id === action.payload._id) state.selected = action.payload
//       })
//   }
// })

// export const { setFilters, setSelected, addRealtimeComplaint, updateRealtimeComplaint, clearComplaints } = complaintsSlice.actions
// export default complaintsSlice.reducer

import { createSlice } from '@reduxjs/toolkit'

const DUMMY_COMPLAINTS = [
  {
    _id: 'c001',
    complaintId: 'CC-A1B2C3',
    title: 'Large pothole on MG Road',
    description: 'There is a very large pothole near the main bus stop on MG Road causing accidents.',
    category: 'roads',
    categoryIcon: '🛣️',
    categoryLabel: 'Roads & Infrastructure',
    priority: 'high',
    status: 'in_progress',
    isEmergency: false,
    location: { lat: 28.6139, lng: 77.2090, address: 'MG Road, Near Bus Stop, Block 4' },
    images: [],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: { _id: 'worker_001', name: 'Rajan Kumar', phone: '+91 9876543212' },
    aiConfidence: 0.92,
    aiProcessed: true,
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 7200000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Approved by admin', createdAt: new Date(Date.now() - 5400000).toISOString(), updatedBy: 'Admin' },
      { status: 'assigned', notes: 'Assigned to worker', createdAt: new Date(Date.now() - 3600000).toISOString(), updatedBy: 'Admin' },
      { status: 'in_progress', notes: 'Worker started repair', createdAt: new Date(Date.now() - 1800000).toISOString(), updatedBy: 'Rajan Kumar' }
    ]
  },
  {
    _id: 'c002',
    complaintId: 'CC-D4E5F6',
    title: 'Street light not working',
    description: 'Three street lights in Sector 15 Block B have been non-functional for over a week.',
    category: 'streetlights',
    categoryIcon: '💡',
    categoryLabel: 'Street Lights',
    priority: 'medium',
    status: 'approved',
    isEmergency: false,
    location: { lat: 28.6200, lng: 77.2150, address: 'Sector 15, Block B, Near Park' },
    images: [],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: null,
    aiConfidence: 0.87,
    aiProcessed: true,
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Verified and approved', createdAt: new Date(Date.now() - 43200000).toISOString(), updatedBy: 'Admin' }
    ]
  },
  {
    _id: 'c003',
    complaintId: 'CC-G7H8I9',
    title: 'Water pipe burst emergency',
    description: 'Underground water pipe has burst near Gandhi Nagar school. Water flooding the road.',
    category: 'water',
    categoryIcon: '💧',
    categoryLabel: 'Water Supply',
    priority: 'emergency',
    status: 'completed',
    isEmergency: true,
    location: { lat: 28.6300, lng: 77.2200, address: 'Gandhi Nagar, School Road' },
    images: [],
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: { _id: 'worker_001', name: 'Rajan Kumar', phone: '+91 9876543212' },
    aiConfidence: 0.96,
    aiProcessed: true,
    feedback: { rating: 5, comment: 'Very fast response!' },
    timeline: [
      { status: 'pending', notes: 'Emergency complaint submitted', createdAt: new Date(Date.now() - 172800000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Emergency escalated', createdAt: new Date(Date.now() - 171000000).toISOString(), updatedBy: 'Admin' },
      { status: 'assigned', notes: 'Emergency team dispatched', createdAt: new Date(Date.now() - 170000000).toISOString(), updatedBy: 'Admin' },
      { status: 'in_progress', notes: 'Repair in progress', createdAt: new Date(Date.now() - 168000000).toISOString(), updatedBy: 'Rajan Kumar' },
      { status: 'completed', notes: 'Pipe repaired and road cleared', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedBy: 'Rajan Kumar' }
    ]
  },
  {
    _id: 'c004',
    complaintId: 'CC-J1K2L3',
    title: 'Garbage not collected for 5 days',
    description: 'Garbage collection truck has not visited our area for 5 days. Waste is piling up.',
    category: 'sanitation',
    categoryIcon: '🗑️',
    categoryLabel: 'Sanitation & Waste',
    priority: 'high',
    status: 'pending',
    isEmergency: false,
    location: { lat: 28.6100, lng: 77.2050, address: 'Nehru Colony, Lane 3' },
    images: [],
    createdAt: new Date(Date.now() - 43200000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: null,
    aiConfidence: 0.89,
    aiProcessed: true,
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 43200000).toISOString(), updatedBy: 'Rahul Sharma' }
    ]
  },
  {
    _id: 'c005',
    complaintId: 'CC-M4N5O6',
    title: 'Power outage in residential block',
    description: 'Complete power outage in Block C of Shanti Nagar since morning. 200+ households affected.',
    category: 'electricity',
    categoryIcon: '⚡',
    categoryLabel: 'Electricity',
    priority: 'high',
    status: 'assigned',
    isEmergency: false,
    location: { lat: 28.6250, lng: 77.2100, address: 'Shanti Nagar, Block C' },
    images: [],
    createdAt: new Date(Date.now() - 21600000).toISOString(),
    updatedAt: new Date(Date.now() - 10800000).toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: { _id: 'worker_002', name: 'Arjun Singh', phone: '+91 9876543213' },
    aiConfidence: 0.91,
    aiProcessed: true,
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date(Date.now() - 21600000).toISOString(), updatedBy: 'Rahul Sharma' },
      { status: 'approved', notes: 'Approved', createdAt: new Date(Date.now() - 18000000).toISOString(), updatedBy: 'Admin' },
      { status: 'assigned', notes: 'Assigned to electrician', createdAt: new Date(Date.now() - 10800000).toISOString(), updatedBy: 'Admin' }
    ]
  }
]

const complaintsSlice = createSlice({
  name: 'complaints',
  initialState: {
    list: DUMMY_COMPLAINTS,
    selected: null,
    loading: false,
    error: null,
    filters: { status: '', category: '', priority: '', search: '' },
    totalCount: DUMMY_COMPLAINTS.length
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    setSelected: (state, action) => {
      state.selected = action.payload
    },
    addComplaint: (state, action) => {
      state.list.unshift(action.payload)
      state.totalCount++
    },
    updateComplaint: (state, action) => {
      const idx = state.list.findIndex(c => c._id === action.payload._id)
      if (idx !== -1) state.list[idx] = { ...state.list[idx], ...action.payload }
      if (state.selected?._id === action.payload._id) {
        state.selected = { ...state.selected, ...action.payload }
      }
    },
    updateStatus: (state, action) => {
      const { id, status, notes } = action.payload
      const idx = state.list.findIndex(c => c._id === id)
      if (idx !== -1) {
        state.list[idx].status = status
        state.list[idx].updatedAt = new Date().toISOString()
        state.list[idx].timeline = [
          ...(state.list[idx].timeline || []),
          { status, notes, createdAt: new Date().toISOString(), updatedBy: 'System' }
        ]
      }
    },
    addRealtimeComplaint: (state, action) => {
      state.list.unshift(action.payload)
      state.totalCount++
    },
    updateRealtimeComplaint: (state, action) => {
      const idx = state.list.findIndex(c => c._id === action.payload._id)
      if (idx !== -1) state.list[idx] = action.payload
    },
    clearComplaints: (state) => {
      state.list = []
      state.selected = null
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    }
  }
})

export const {
  setFilters,
  setSelected,
  addComplaint,
  updateComplaint,
  updateStatus,
  addRealtimeComplaint,
  updateRealtimeComplaint,
  clearComplaints,
  setLoading
} = complaintsSlice.actions

// Thunks (no real API needed)
export const fetchComplaints = (params) => async (dispatch, getState) => {
  dispatch(setLoading(true))
  await new Promise(r => setTimeout(r, 400))
  dispatch(setLoading(false))
}

export const submitComplaint = (formData) => async (dispatch) => {
  dispatch(setLoading(true))
  await new Promise(r => setTimeout(r, 1000))

  const newComplaint = {
    _id: `c${Date.now()}`,
    complaintId: `CC-${Date.now().toString(36).toUpperCase()}`,
    title: formData.get ? formData.get('title') : formData.title,
    description: formData.get ? formData.get('description') : formData.description,
    category: formData.get ? formData.get('category') : formData.category,
    categoryIcon: formData.get ? formData.get('categoryIcon') : (formData.categoryIcon || '📋'),
    categoryLabel: formData.get ? formData.get('categoryLabel') : (formData.categoryLabel || 'Other'),
    priority: formData.get ? formData.get('priority') : formData.priority,
    status: 'pending',
    isEmergency: formData.get
      ? formData.get('isEmergency') === 'true'
      : (formData.isEmergency || false),
    location: formData.get
      ? JSON.parse(formData.get('location') || '{}')
      : (formData.location || {}),
    images: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    citizen: { _id: 'user_001', name: 'Rahul Sharma' },
    assignedWorker: null,
    aiProcessed: true,
    timeline: [
      { status: 'pending', notes: 'Complaint submitted', createdAt: new Date().toISOString(), updatedBy: 'You' }
    ]
  }

  dispatch(addComplaint(newComplaint))
  dispatch(setLoading(false))
  return newComplaint
}

export const updateComplaintStatus = ({ id, status, notes }) => async (dispatch) => {
  await new Promise(r => setTimeout(r, 500))
  dispatch(updateStatus({ id, status, notes }))
}

export default complaintsSlice.reducer