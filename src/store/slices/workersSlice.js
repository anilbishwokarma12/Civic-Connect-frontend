import { createSlice } from '@reduxjs/toolkit'

const DUMMY_WORKERS = [
  {
    _id: 'w001', name: 'Rajan Kumar',   email: 'rajan@civic.gov',  phone: '+91 9876543210',
    department: 'roads',       specialty: 'Road Maintenance & Pothole Repair',
    status: 'busy',      rating: 4.8, tasksCompleted: 47, joinedAt: '2023-01-15',
    assignedTasks: 3, avatar: 'R'
  },
  {
    _id: 'w002', name: 'Priya Sharma',  email: 'priya@civic.gov',  phone: '+91 9876543211',
    department: 'water',       specialty: 'Pipe Repair & Water Supply',
    status: 'available', rating: 4.9, tasksCompleted: 62, joinedAt: '2022-11-20',
    assignedTasks: 1, avatar: 'P'
  },
  {
    _id: 'w003', name: 'Arjun Singh',   email: 'arjun@civic.gov',  phone: '+91 9876543212',
    department: 'electricity', specialty: 'Electrical Faults & Transformer',
    status: 'available', rating: 4.6, tasksCompleted: 38, joinedAt: '2023-03-10',
    assignedTasks: 2, avatar: 'A'
  },
  {
    _id: 'w004', name: 'Meena Patel',   email: 'meena@civic.gov',  phone: '+91 9876543213',
    department: 'sanitation',  specialty: 'Waste Collection & Street Cleaning',
    status: 'offline',   rating: 4.7, tasksCompleted: 55, joinedAt: '2022-09-05',
    assignedTasks: 0, avatar: 'M'
  },
  {
    _id: 'w005', name: 'Vikram Rao',    email: 'vikram@civic.gov', phone: '+91 9876543214',
    department: 'drainage',    specialty: 'Drain Unblocking & Sewage',
    status: 'available', rating: 4.5, tasksCompleted: 29, joinedAt: '2023-06-01',
    assignedTasks: 1, avatar: 'V'
  },
  {
    _id: 'w006', name: 'Sunita Devi',   email: 'sunita@civic.gov', phone: '+91 9876543215',
    department: 'roads',       specialty: 'Street Lights & Road Signs',
    status: 'busy',      rating: 4.9, tasksCompleted: 71, joinedAt: '2022-07-18',
    assignedTasks: 4, avatar: 'S'
  },
  {
    _id: 'w007', name: 'Deepak Verma',  email: 'deepak@civic.gov', phone: '+91 9876543216',
    department: 'animals',     specialty: 'Animal Control & Stray Management',
    status: 'available', rating: 4.3, tasksCompleted: 22, joinedAt: '2023-08-01',
    assignedTasks: 1, avatar: 'D'
  }
]

const workersSlice = createSlice({
  name: 'workers',
  initialState: {
    list: DUMMY_WORKERS,
    loading: false,
    error: null
  },
  reducers: {
    setLoading: (s, a) => { s.loading = a.payload },
    setError:   (s, a) => { s.error   = a.payload },

    addWorker: (s, a) => {
      s.list.unshift({ ...a.payload, _id: `w${Date.now()}`, tasksCompleted: 0, assignedTasks: 0 })
    },
    editWorker: (s, a) => {
      const i = s.list.findIndex(w => w._id === a.payload.id)
      if (i !== -1) s.list[i] = { ...s.list[i], ...a.payload.data }
    },
    removeWorker: (s, a) => {
      s.list = s.list.filter(w => w._id !== a.payload)
    },
    changeWorkerStatus: (s, a) => {
      const w = s.list.find(w => w._id === a.payload.id)
      if (w) w.status = a.payload.status
    }
  }
})

export const {
  setLoading, setError, addWorker, editWorker, removeWorker, changeWorkerStatus
} = workersSlice.actions

// Thunks
export const fetchWorkers = () => async (dispatch) => {
  dispatch(setLoading(true))
  await new Promise(r => setTimeout(r, 400))
  dispatch(setLoading(false))
}

export const createWorker = (data) => async (dispatch) => {
  await new Promise(r => setTimeout(r, 600))
  dispatch(addWorker({ ...data, avatar: data.name?.[0]?.toUpperCase() || 'W' }))
  return data
}

export const updateWorker = ({ id, data }) => async (dispatch) => {
  await new Promise(r => setTimeout(r, 600))
  dispatch(editWorker({ id, data }))
  return { id, ...data }
}

export const deleteWorker = (id) => async (dispatch) => {
  await new Promise(r => setTimeout(r, 400))
  dispatch(removeWorker(id))
  return id
}

export default workersSlice.reducer