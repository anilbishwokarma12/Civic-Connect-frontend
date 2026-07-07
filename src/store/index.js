// src/store/index.js
import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import complaintsReducer from './slices/complaintsSlice'
import workersReducer from './slices/workersSlice'
import citizensReducer from './slices/citizensSlice'
import notificationsReducer from './slices/notificationsSlice'
import assistanceReducer from './slices/assistanceSlice'
import dashboardReducer from './slices/dashboardSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    complaints: complaintsReducer,
    dashboard: dashboardReducer,
    workers: workersReducer,
    citizens: citizensReducer,
    notifications: notificationsReducer,
    assistance: assistanceReducer,
  },
})

export default store