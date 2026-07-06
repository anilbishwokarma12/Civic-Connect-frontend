import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { citizensAPI } from '../../api/citizens'

// ── Async Thunks ──
export const fetchCitizens = createAsyncThunk(
  'citizens/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.getAll(params)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const fetchCitizenById = createAsyncThunk(
  'citizens/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.getById(id)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const createCitizen = createAsyncThunk(
  'citizens/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.create(data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const updateCitizen = createAsyncThunk(
  'citizens/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.update(id, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const verifyCitizen = createAsyncThunk(
  'citizens/verify',
  async ({ id, status, notes }, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.verify(id, { status, notes })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const suspendCitizen = createAsyncThunk(
  'citizens/suspend',
  async ({ id, reason, duration }, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.suspend(id, { reason, duration })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const deleteCitizen = createAsyncThunk(
  'citizens/delete',
  async (id, { rejectWithValue }) => {
    try {
      await citizensAPI.delete(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const sendWarning = createAsyncThunk(
  'citizens/sendWarning',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.sendWarning(id, { reason })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

export const addNote = createAsyncThunk(
  'citizens/addNote',
  async ({ id, note }, { rejectWithValue }) => {
    try {
      const res = await citizensAPI.addNote(id, { note })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message)
    }
  }
)

const initialState = {
  list: [],
  selected: null,
  loading: false,
  error: null,
  stats: {
    total: 0,
    verified: 0,
    pending: 0,
    blocked: 0,
    newToday: 0,
    newThisWeek: 0,
  }
}

const citizensSlice = createSlice({
  name: 'citizens',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearSelected: (state) => {
      state.selected = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchCitizens.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCitizens.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload.citizens || action.payload || []
        if (action.payload.stats) {
          state.stats = action.payload.stats
        }
      })
      .addCase(fetchCitizens.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Fetch by id
      .addCase(fetchCitizenById.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCitizenById.fulfilled, (state, action) => {
        state.loading = false
        state.selected = action.payload
      })
      .addCase(fetchCitizenById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      
      // Create
      .addCase(createCitizen.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
      })
      
      // Update
      .addCase(updateCitizen.fulfilled, (state, action) => {
        const index = state.list.findIndex(c => c._id === action.payload._id)
        if (index !== -1) {
          state.list[index] = action.payload
        }
        if (state.selected?._id === action.payload._id) {
          state.selected = action.payload
        }
      })
      
      // Verify
      .addCase(verifyCitizen.fulfilled, (state, action) => {
        const index = state.list.findIndex(c => c._id === action.payload._id)
        if (index !== -1) {
          state.list[index] = action.payload
        }
        if (state.selected?._id === action.payload._id) {
          state.selected = action.payload
        }
      })
      
      // Delete
      .addCase(deleteCitizen.fulfilled, (state, action) => {
        state.list = state.list.filter(c => c._id !== action.payload)
        if (state.selected?._id === action.payload) {
          state.selected = null
        }
      })
  }
})

export const { clearError, clearSelected } = citizensSlice.actions
export default citizensSlice.reducer