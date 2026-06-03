import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { complaintsAPI } from '../../api/complaints'

export const fetchComplaints = createAsyncThunk('complaints/fetchAll', async (params, { rejectWithValue }) => {
  try { const res = await complaintsAPI.getAll(params); return res.data }
  catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const submitComplaint = createAsyncThunk('complaints/submit', async (data, { rejectWithValue }) => {
  try { const res = await complaintsAPI.create(data); return res.data }
  catch (err) { return rejectWithValue(err.response?.data?.message) }
})

export const updateComplaintStatus = createAsyncThunk('complaints/updateStatus', async ({ id, status, notes }, { rejectWithValue }) => {
  try { const res = await complaintsAPI.updateStatus(id, { status, notes }); return res.data }
  catch (err) { return rejectWithValue(err.response?.data?.message) }
})

const complaintsSlice = createSlice({
  name: 'complaints',
  initialState: {
    list: [], selected: null, loading: false, error: null,
    filters: { status: '', category: '', priority: '', search: '', page: 1 },
    totalCount: 0, stats: {}
  },
  reducers: {
    setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload } },
    setSelected: (state, action) => { state.selected = action.payload },
    addRealtimeComplaint: (state, action) => { state.list.unshift(action.payload) },
    updateRealtimeComplaint: (state, action) => {
      const idx = state.list.findIndex(c => c._id === action.payload._id)
      if (idx !== -1) state.list[idx] = action.payload
    },
    clearComplaints: (state) => { state.list = []; state.selected = null }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComplaints.pending, (state) => { state.loading = true })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload.complaints || []
        state.totalCount = action.payload.total || 0
        state.stats = action.payload.stats || {}
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false; state.error = action.payload
      })
      .addCase(submitComplaint.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
      })
      .addCase(updateComplaintStatus.fulfilled, (state, action) => {
        const idx = state.list.findIndex(c => c._id === action.payload._id)
        if (idx !== -1) state.list[idx] = action.payload
        if (state.selected?._id === action.payload._id) state.selected = action.payload
      })
  }
})

export const { setFilters, setSelected, addRealtimeComplaint, updateRealtimeComplaint, clearComplaints } = complaintsSlice.actions
export default complaintsSlice.reducer