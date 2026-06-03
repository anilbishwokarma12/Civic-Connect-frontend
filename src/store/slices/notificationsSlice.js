import { createSlice } from '@reduxjs/toolkit'

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { list: [], unreadCount: 0 },
  reducers: {
    addNotification: (state, action) => {
      state.list.unshift({
        ...action.payload,
        id: Date.now(),
        read: false,
        createdAt: new Date().toISOString()
      })
      state.unreadCount++
    },
    markAsRead: (state, action) => {
      const n = state.list.find(n => n.id === action.payload)
      if (n && !n.read) { n.read = true; state.unreadCount = Math.max(0, state.unreadCount - 1) }
    },
    markAllRead: (state) => {
      state.list.forEach(n => n.read = true)
      state.unreadCount = 0
    },
    clearNotifications: (state) => {
      state.list = []
      state.unreadCount = 0
    }
  }
})

export const { addNotification, markAsRead, markAllRead, clearNotifications } = notificationsSlice.actions
export default notificationsSlice.reducer