import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import complaintsReducer from './slices/complaintsSlice'
import workersReducer from './slices/workersSlice'
import citizensReducer from './slices/citizensSlice'
import notificationsReducer from './slices/notificationsSlice'
import assistanceReducer from './slices/assistanceSlice'  // ← ADD THIS

export const store = configureStore({
  reducer: {
    auth: authReducer,
    complaints: complaintsReducer,
    workers: workersReducer,
    citizens: citizensReducer,
    notifications: notificationsReducer,
    assistance: assistanceReducer,  // ← ADD THIS
  },
})