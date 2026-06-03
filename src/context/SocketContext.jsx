import { createContext, useContext, useRef } from 'react'

const SocketContext = createContext(null)

export const SocketProvider = ({ children }) => {
  const listeners = useRef({})

  const on = (event, cb) => {
    if (!listeners.current[event]) listeners.current[event] = []
    listeners.current[event].push(cb)
  }

  const off = (event, cb) => {
    if (!listeners.current[event]) return
    if (cb) listeners.current[event] = listeners.current[event].filter(fn => fn !== cb)
    else delete listeners.current[event]
  }

  const emit = (event, data) => {
    console.log('[Socket Mock] emit:', event, data)
  }

  return (
    <SocketContext.Provider value={{ isConnected: true, on, off, emit, socket: null }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)