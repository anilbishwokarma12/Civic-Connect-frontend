import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HiChatBubbleLeftRight, HiXMark, HiPaperAirplane, HiSparkles } from 'react-icons/hi2'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const BOT_RESPONSES = {
  greet: "👋 Hi! I'm Civic AI, your smart assistant. How can I help you today?\n\n• Submit a complaint\n• Track your complaint\n• Find help & FAQ\n• Emergency assistance",
  submit: "To submit a complaint:\n1. Click 'New Complaint' in the sidebar\n2. Fill in the details\n3. Upload photos\n4. Add your location\n5. Submit!\n\nWould you like me to take you there?",
  track: "To track your complaint:\n• Go to 'My Complaints' in the sidebar\n• Click on any complaint to see its status\n• You'll receive realtime notifications on updates!\n\nYour complaint statuses: Pending → Approved → Assigned → In Progress → Completed",
  emergency: "🚨 For emergencies:\n• Select 'Emergency' priority when submitting\n• Or call local emergency: 112\n• Your complaint will be escalated immediately!\n\nDo you want to submit an emergency complaint now?",
  faq: "📋 Common FAQs:\n\nQ: How long does resolution take?\nA: Typically 3-7 working days\n\nQ: Can I edit my complaint?\nA: Within 30 minutes of submission\n\nQ: How do I give feedback?\nA: After completion, rate the work",
  default: "I'm not sure I understood that. Try asking about:\n• Submitting complaints\n• Tracking status\n• Emergency help\n• FAQ"
}

const getResponse = (msg) => {
  const lower = msg.toLowerCase()
  if (lower.match(/hi|hello|hey|start/)) return BOT_RESPONSES.greet
  if (lower.match(/submit|new|complaint|create|report/)) return BOT_RESPONSES.submit
  if (lower.match(/track|status|where|check|find/)) return BOT_RESPONSES.track
  if (lower.match(/emergency|urgent|danger|fire|flood/)) return BOT_RESPONSES.emergency
  if (lower.match(/faq|question|how|what|when|why/)) return BOT_RESPONSES.faq
  return BOT_RESPONSES.default
}

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([{ id: 1, text: BOT_RESPONSES.greet, sender: 'bot', time: new Date() }])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showPulse, setShowPulse] = useState(true)
  const navigate = useNavigate()
  const { role } = useAuth()
  const bottomRef = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])
  useEffect(() => { setTimeout(() => setShowPulse(false), 5000) }, [])

  const send = async () => {
    if (!input.trim()) return
    const userMsg = { id: Date.now(), text: input, sender: 'user', time: new Date() }
    setMessages(prev => [...prev, userMsg])
    const q = input; setInput('')
    setIsTyping(true)

    await new Promise(r => setTimeout(r, 800 + Math.random() * 700))
    const response = getResponse(q)
    setIsTyping(false)
    setMessages(prev => [...prev, { id: Date.now(), text: response, sender: 'bot', time: new Date() }])

    if (q.toLowerCase().includes('submit') && q.toLowerCase().includes('yes')) {
      navigate(role === 'citizen' ? '/submit-complaint' : '/dashboard')
    }
  }

  const quickReplies = ['Submit complaint', 'Track status', 'Emergency help', 'FAQ']

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-80 sm:w-96 bg-white dark:bg-gray-900
              border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-primary-600 to-civic-teal">
              <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
                <HiSparkles size={16} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-white text-sm">Civic AI Assistant</p>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                  <span className="text-xs text-white/70">Online • Smart Assistant</span>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white">
                <HiXMark size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="h-72 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-950">
              <AnimatePresence initial={false}>
                {messages.map(msg => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                        <HiSparkles size={12} className="text-primary-600" />
                      </div>
                    )}
                    <div className={`max-w-[80%] rounded-2xl px-3 py-2.5 ${
                      msg.sender === 'user'
                        ? 'bg-primary-600 text-white rounded-tr-sm'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-tl-sm shadow-sm'
                    }`}>
                      <p className="text-xs leading-relaxed whitespace-pre-line">{msg.text}</p>
                    </div>
                  </motion.div>
                ))}

                {isTyping && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <HiSparkles size={12} className="text-primary-600" />
                    </div>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-sm px-3 py-2 shadow-sm">
                      <div className="flex gap-1">
                        {[0, 1, 2].map(i => (
                          <motion.span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full"
                            animate={{ y: [0, -3, 0] }} transition={{ delay: i * 0.15, repeat: Infinity, duration: 0.7 }} />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>

            {/* Quick Replies */}
            <div className="flex gap-1.5 px-3 py-2 overflow-x-auto scrollbar-hide border-t border-gray-100 dark:border-gray-800">
              {quickReplies.map(r => (
                <button key={r} onClick={() => { setInput(r); setTimeout(send, 100) }}
                  className="flex-shrink-0 text-xs px-2.5 py-1.5 bg-primary-50 dark:bg-primary-900/20
                    text-primary-700 dark:text-primary-400 rounded-full hover:bg-primary-100 transition-colors">
                  {r}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="px-3 py-3 border-t border-gray-100 dark:border-gray-800">
              <div className="flex gap-2">
                <input value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && send()}
                  placeholder="Ask me anything..."
                  className="flex-1 text-xs px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded-xl
                    text-gray-700 dark:text-gray-300 placeholder-gray-400 outline-none" />
                <motion.button whileTap={{ scale: 0.9 }} onClick={send}
                  className="w-8 h-8 bg-primary-600 text-white rounded-xl flex items-center justify-center">
                  <HiPaperAirplane size={14} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        onClick={() => { setIsOpen(!isOpen); setShowPulse(false) }}
        className="w-14 h-14 bg-gradient-to-br from-primary-600 to-civic-teal rounded-2xl
          flex items-center justify-center shadow-lg shadow-primary-500/30 relative"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <HiXMark size={24} className="text-white" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <HiChatBubbleLeftRight size={24} className="text-white" />
            </motion.div>
          )}
        </AnimatePresence>
        {showPulse && !isOpen && (
          <span className="absolute inset-0 rounded-2xl bg-primary-500 animate-ping opacity-30" />
        )}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-gray-950" />
        )}
      </motion.button>
    </div>
  )
}

export default ChatBot