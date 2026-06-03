import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import { HiCpuChip, HiCheckCircle, HiXCircle, HiExclamationTriangle, HiArrowPath, HiChartBar } from 'react-icons/hi2'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

const MOCK_VALIDATIONS = [
  { id: 'CC-A1B2C3', title: 'Road pothole near market', category: 'roads', confidence: 0.94, status: 'valid', priority: 'high', image: true, timestamp: new Date(Date.now() - 120000).toISOString() },
  { id: 'CC-D4E5F6', title: 'Street light not working', category: 'streetlights', confidence: 0.87, status: 'valid', priority: 'medium', image: true, timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: 'CC-G7H8I9', title: 'Random selfie uploaded', category: 'other', confidence: 0.12, status: 'invalid', priority: 'low', image: false, timestamp: new Date(Date.now() - 450000).toISOString() },
  { id: 'CC-J1K2L3', title: 'Water pipe leaking badly', category: 'water', confidence: 0.96, status: 'valid', priority: 'emergency', image: true, timestamp: new Date(Date.now() - 600000).toISOString() },
  { id: 'CC-M4N5O6', title: 'Garbage pile at corner', category: 'sanitation', confidence: 0.89, status: 'valid', priority: 'high', image: true, timestamp: new Date(Date.now() - 750000).toISOString() },
  { id: 'CC-P7Q8R9', title: 'Blurry unrelated photo', category: 'other', confidence: 0.08, status: 'invalid', priority: 'low', image: false, timestamp: new Date(Date.now() - 900000).toISOString() }
]

const CONFIDENCE_TREND = [
  { time: '6h ago', avg: 0.82 }, { time: '5h ago', avg: 0.85 }, { time: '4h ago', avg: 0.79 },
  { time: '3h ago', avg: 0.88 }, { time: '2h ago', avg: 0.91 }, { time: '1h ago', avg: 0.87 }, { time: 'Now', avg: 0.93 }
]

const CATEGORY_ACCURACY = [
  { category: 'Roads', accuracy: 94 }, { category: 'Water', accuracy: 91 },
  { category: 'Electric', accuracy: 96 }, { category: 'Sanitation', accuracy: 88 },
  { category: 'Lights', accuracy: 89 }, { category: 'Other', accuracy: 72 }
]

export default function AIMonitor() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [validations, setValidations] = useState(MOCK_VALIDATIONS)
  const [overrides, setOverrides] = useState({})
  const [filter, setFilter] = useState('all')
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(() => {
      setValidations(prev => {
        const newEntry = {
          id: `CC-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
          title: ['Broken sidewalk', 'Water stagnation', 'Power outage', 'Overflowing drain'][Math.floor(Math.random() * 4)],
          category: ['roads', 'water', 'electricity', 'drainage'][Math.floor(Math.random() * 4)],
          confidence: 0.7 + Math.random() * 0.28,
          status: 'valid',
          priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
          image: true,
          timestamp: new Date().toISOString()
        }
        return [newEntry, ...prev].slice(0, 20)
      })
    }, 8000)
    return () => clearInterval(interval)
  }, [autoRefresh])

  const handleOverride = (id, action) => {
    setOverrides(prev => ({ ...prev, [id]: action }))
    setValidations(prev => prev.map(v => v.id === id ? { ...v, status: action === 'approve' ? 'valid' : 'invalid', overridden: true } : v))
  }

  const filtered = validations.filter(v => {
    if (filter === 'valid') return v.status === 'valid' && !v.overridden
    if (filter === 'invalid') return v.status === 'invalid'
    if (filter === 'overridden') return v.overridden
    return true
  })

  const stats = {
    total: validations.length,
    valid: validations.filter(v => v.status === 'valid').length,
    invalid: validations.filter(v => v.status === 'invalid').length,
    overridden: validations.filter(v => v.overridden).length,
    avgConfidence: (validations.reduce((sum, v) => sum + v.confidence, 0) / validations.length * 100).toFixed(1)
  }

  const getConfidenceColor = (c) => {
    if (c >= 0.8) return 'text-green-600'
    if (c >= 0.5) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getConfidenceBg = (c) => {
    if (c >= 0.8) return 'bg-green-500'
    if (c >= 0.5) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="AI Monitor" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* AI Status Banner */}
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="card p-4 flex items-center gap-4 bg-gradient-to-r from-primary-50 to-violet-50 dark:from-primary-900/20 dark:to-violet-900/20">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center">
              <HiCpuChip size={24} className="text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white">AI Validation Engine — Active</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">NLP + Computer Vision pipeline running. {stats.total} complaints processed.</p>
            </div>
            <button onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                autoRefresh ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
              }`}>
              <HiArrowPath size={16} className={autoRefresh ? 'animate-spin' : ''} />
              {autoRefresh ? 'Live' : 'Paused'}
            </button>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Processed', value: stats.total, color: 'text-blue-600' },
              { label: 'Valid', value: stats.valid, color: 'text-green-600' },
              { label: 'Invalid', value: stats.invalid, color: 'text-red-600' },
              { label: 'Overridden', value: stats.overridden, color: 'text-orange-600' },
              { label: 'Avg Confidence', value: `${stats.avgConfidence}%`, color: 'text-purple-600' }
            ].map((s, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }} className="stat-card text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{s.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Confidence Trend */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Confidence Score Trend</h3>
              <ResponsiveContainer width="100%" height={180}>
                <LineChart data={CONFIDENCE_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="time" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0.6, 1.0]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v * 100).toFixed(0)}%`} />
                  <Tooltip formatter={v => `${(v * 100).toFixed(1)}%`} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Line type="monotone" dataKey="avg" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Category Accuracy */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
              className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Category Classification Accuracy (%)</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={CATEGORY_ACCURACY} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="category" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                  <Bar dataKey="accuracy" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Validation List */}
          <div className="card">
            <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white">Live Validation Results</h3>
              <div className="flex gap-2">
                {['all', 'valid', 'invalid', 'overridden'].map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                      filter === f ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    }`}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-800 max-h-96 overflow-y-auto">
              <AnimatePresence initial={false}>
                {filtered.map((v, i) => (
                  <motion.div key={v.id}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    {/* Status Icon */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      v.status === 'valid' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'
                    }`}>
                      {v.status === 'valid'
                        ? <HiCheckCircle size={18} className="text-green-600" />
                        : <HiXCircle size={18} className="text-red-600" />
                      }
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate">{v.title}</span>
                        {v.overridden && (
                          <span className="text-xs px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 rounded-full">Overridden</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span className="font-mono">{v.id}</span>
                        <span className="capitalize">{v.category}</span>
                        <span className="capitalize">{v.priority} priority</span>
                      </div>
                    </div>

                    {/* Confidence */}
                    <div className="text-right mr-4">
                      <p className={`text-sm font-bold ${getConfidenceColor(v.confidence)}`}>
                        {(v.confidence * 100).toFixed(0)}%
                      </p>
                      <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mt-1">
                        <div className={`h-1.5 rounded-full ${getConfidenceBg(v.confidence)}`}
                          style={{ width: `${v.confidence * 100}%` }} />
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">confidence</p>
                    </div>

                    {/* Manual Override */}
                    {!v.overridden && (
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button onClick={() => handleOverride(v.id, 'approve')}
                          className="px-2.5 py-1.5 text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg hover:bg-green-200 transition-colors">
                          ✅
                        </button>
                        <button onClick={() => handleOverride(v.id, 'reject')}
                          className="px-2.5 py-1.5 text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-200 transition-colors">
                          ❌
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}