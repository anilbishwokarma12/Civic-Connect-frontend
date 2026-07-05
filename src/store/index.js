import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import notificationsReducer from './slices/notificationsSlice'
import complaintsReducer from './slices/complaintsSlice'
import workersReducer from './slices/workersSlice'  

export const store = configureStore({
  reducer: {
    auth: authReducer,
    notifications: notificationsReducer,
    complaints: complaintsReducer, 
    workers: workersReducer  
  },
  middleware: (get) => get({ serializableCheck: false })
})