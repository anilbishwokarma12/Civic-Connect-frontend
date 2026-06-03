import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSocket } from '../../context/SocketContext'
import { useAuth } from '../../hooks/useAuth'
import { HiPaperAirplane, HiPaperClip, HiXMark } from 'react-icons/hi2'
import { formatDate } from '../../utils/helpers'

const ChatWindow = ({ chatId, recipientName, onClose }) => {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const { on, off, emit } = useSocket()
  const { user } = useAuth()
  const bottomRef = useRef(null)
  const typingTimer = useRef(null)

  useEffect(() => {
    if (!chatId) return
    emit('chat:join', { chatId })

    const msgHandler = (msg) => setMessages(prev => [...prev, msg])
    const typingHandler = ({ userId }) => {
      if (userId !== user?._id) {
        setIsTyping(true)
        clearTimeout(typingTimer.current)
        typingTimer.current = setTimeout(() => setIsTyping(false), 2000)
      }
    }

    on('chat:message', msgHandler)
    on('chat:typing', typingHandler)
    return () => { off('chat:message', msgHandler); off('chat:typing', typingHandler) }
  }, [chatId, emit, on, off, user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = useCallback(() => {
    if (!input.trim()) return
    const msg = { chatId, content: input.trim(), senderId: user?._id, senderName: user?.name, timestamp: new Date().toISOString() }
    emit('chat:send', msg)
    setMessages(prev => [...prev, { ...msg, self: true }])
    setInput('')
  }, [input, chatId, emit, user])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
    else emit('chat:typing', { chatId, userId: user?._id })
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center
            text-primary-700 dark:text-primary-400 font-semibold text-sm">
            {recipientName?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <p className="font-medium text-sm text-gray-900 dark:text-white">{recipientName || 'Chat'}</p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              <span className="text-xs text-gray-400">Online</span>
            </div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <HiXMark size={18} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={`flex ${msg.self || msg.senderId === user?._id ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                msg.self || msg.senderId === user?._id
                  ? 'bg-primary-600 text-white rounded-tr-md'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-md'
              }`}>
                {!(msg.self || msg.senderId === user?._id) && (
                  <p className="text-xs font-medium opacity-70 mb-1">{msg.senderName}</p>
                )}
                <p className="text-sm leading-relaxed">{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.self || msg.senderId === user?._id ? 'text-white/60' : 'text-gray-400'}`}>
                  {formatDate(msg.timestamp)}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2.5">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full"
                    animate={{ y: [0, -4, 0] }} transition={{ delay: i * 0.15, repeat: Infinity, duration: 0.8 }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
        <div className="flex items-end gap-2 bg-gray-100 dark:bg-gray-800 rounded-2xl px-4 py-2">
          <textarea
            value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white
              placeholder-gray-400 outline-none resize-none max-h-24"
          />
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={sendMessage}
            disabled={!input.trim()}
            className="w-8 h-8 bg-primary-600 hover:bg-primary-700 disabled:opacity-40
              text-white rounded-xl flex items-center justify-center transition-colors flex-shrink-0"
          >
            <HiPaperAirplane size={14} />
          </motion.button>
        </div>
      </div>
    </div>
  )
}

export default ChatWindow