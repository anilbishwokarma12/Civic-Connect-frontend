import { useSelector, useDispatch } from 'react-redux'
import { logoutUser } from '../store/slices/authSlice'
import { useNavigate } from 'react-router-dom'

export const useAuth = () => {
  const { user, token, isAuthenticated, loading } = useSelector(state => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const logout = async () => {
    await dispatch(logoutUser())
    navigate('/login')
  }

  const getDashboardPath = (role) => {
    const paths = { citizen: '/dashboard', admin: '/admin', worker: '/worker' }
    return paths[role] || '/dashboard'
  }

  return {
    user,
    token,
    isAuthenticated,
    loading,
    logout,
    getDashboardPath,
    isAdmin: user?.role === 'admin',
    isWorker: user?.role === 'worker',
    isCitizen: user?.role === 'citizen',
    role: user?.role
  }
}