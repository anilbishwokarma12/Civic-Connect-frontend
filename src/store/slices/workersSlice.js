import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { workersAPI } from '../../api/workers'

export const fetchWorkers = createAsyncThunk('workers/fetchAll', async (_, { rejectWithValue }) => {
  try { const res = await workersAPI.getAll(); return res.data }
  catch (err) { return rejectWithValue(err.response?.data?.message) }
})

const workersSlice = createSlice({
  name: 'workers',
  initialState: { list: [], loading: false, error: null },
  reducers: {
    updateWorkerStatus: (state, action) => {
      const w = state.list.find(w => w._id === action.payload.id)
      if (w) w.status = action.payload.status
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkers.pending, (state) => { state.loading = true })
      .addCase(fetchWorkers.fulfilled, (state, action) => { state.loading = false; state.list = action.payload })
      .addCase(fetchWorkers.rejected, (state, action) => { state.loading = false; state.error = action.payload })
  }
})
export const { updateWorkerStatus } = workersSlice.actions
export default workersSlice.reducer