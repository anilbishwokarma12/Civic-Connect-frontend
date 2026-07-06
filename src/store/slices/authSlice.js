import { createSlice } from '@reduxjs/toolkit'

const USERS = {
  'citizen@demo.com': { _id: '1', name: 'Rahul Sharma', email: 'citizen@demo.com', role: 'citizen' },
  'admin@demo.com':   { _id: '2', name: 'Anjali Verma', email: 'admin@demo.com',   role: 'admin'   },
  'worker@demo.com':  { _id: '3', name: 'Rajan Kumar',  email: 'worker@demo.com',  role: 'worker'  }
}

const loadUser = () => {
  try {
    const raw = localStorage.getItem('civic_user')
    if (raw) {
      const u = JSON.parse(raw)
      if (u && u.role) return u
    }
  } catch {}
  return null
}

const saved = loadUser()

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: saved,
    isAuthenticated: !!saved,
    loading: false,
    error: null,
    registrationSuccess: false
  },
  reducers: {
    startLoading: (s) => { s.loading = true; s.error = null },
    setUser: (s, a) => {
      s.loading = false
      s.user = a.payload
      s.isAuthenticated = true
      s.error = null
      localStorage.setItem('civic_user', JSON.stringify(a.payload))
    },
    setError: (s, a) => {
      s.loading = false
      s.error = a.payload
    },
    clearError: (s) => { s.error = null },
    doLogout: (s) => {
      s.user = null
      s.isAuthenticated = false
      s.error = null
      localStorage.removeItem('civic_user')
    },
    updateUser: (s, a) => {
      s.user = { ...s.user, ...a.payload }
      localStorage.setItem('civic_user', JSON.stringify(s.user))
    },
    setRegSuccess: (s) => {
      s.loading = false
      s.registrationSuccess = true
    },
    // ADD THESE TWO REDUCERS:
    resetRegSuccess: (s) => {
      s.registrationSuccess = false
    },
    clearRegistrationSuccess: (s) => {
      s.registrationSuccess = false
    }
  }
})

export const {
  startLoading, setUser, setError, clearError,
  doLogout, updateUser, setRegSuccess,
  resetRegSuccess, clearRegistrationSuccess  // ADD THESE TO EXPORTS
} = authSlice.actions

export const loginUser = (creds) => async (dispatch) => {
  dispatch(startLoading())
  await new Promise(r => setTimeout(r, 700))
  const email = (creds.email || '').toLowerCase().trim()
  const pass = (creds.password || '').trim()
  const user = USERS[email]
  if (!user) { dispatch(setError('Email not found. Use citizen@demo.com / admin@demo.com / worker@demo.com')); return }
  if (pass !== 'demo123') { dispatch(setError('Wrong password. Password is: demo123')); return }
  dispatch(setUser(user))
}

export const logoutUser = () => (dispatch) => {
  dispatch(doLogout())
}

export const registerUser = (userData) => async (dispatch) => {
  dispatch(startLoading())
  await new Promise(r => setTimeout(r, 800))
  // You can use userData here if needed
  console.log('Registration data:', userData)
  dispatch(setRegSuccess())
}

export default authSlice.reducer