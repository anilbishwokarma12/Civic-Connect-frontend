import { createContext, useContext } from 'react'

const NotificationContext = createContext(null)

export const NotificationProvider = ({ children }) => {
  const requestPermission = async () => 'denied'

  return (
    <NotificationContext.Provider value={{ requestPermission }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)