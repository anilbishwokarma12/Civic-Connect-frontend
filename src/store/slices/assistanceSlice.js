import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { assistanceAPI } from '../../api/assistance'

export const fetchAssistanceRequests = createAsyncThunk(
  'assistance/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await assistanceAPI.getAll(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const createAssistanceRequest = createAsyncThunk(
  'assistance/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await assistanceAPI.create(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const updateAssistanceRequest = createAsyncThunk(
  'assistance/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await assistanceAPI.update(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

const initialState = {
  list: [],
  loading: false,
  error: null,
}

const assistanceSlice = createSlice({
  name: 'assistance',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    addAssistance: (state, action) => {
      state.list.unshift(action.payload)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssistanceRequests.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAssistanceRequests.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchAssistanceRequests.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createAssistanceRequest.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
      })
  }
})

export const { clearError, addAssistance } = assistanceSlice.actions
export default assistanceSlice.reducer