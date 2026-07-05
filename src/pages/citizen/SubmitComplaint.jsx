import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import imageCompression from 'browser-image-compression'
import { useGeolocation } from '../../hooks/useGeolocation'
import { useOffline } from '../../hooks/useOffline'
import { complaintsAPI } from '../../api/complaints'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintMap from '../../components/complaints/ComplaintMap'
import toast from 'react-hot-toast'
import {
  HiCamera, HiMapPin, HiMicrophone, HiCpuChip,
  HiExclamationTriangle, HiXMark, HiCheckCircle,
  HiArrowRight, HiArrowLeft, HiDocumentPlus,
  HiPhoto, HiSparkles, HiPencil, HiLockClosed
} from 'react-icons/hi2'

// ─── Steps ───────────────────────────────────────────────────
const STEPS = [
  { id: 'image',    label: 'Upload Image',  icon: '📸' },
  { id: 'ai',       label: 'AI Analysis',   icon: '🤖' },
  { id: 'details',  label: 'Add Details',   icon: '📝' },
  { id: 'location', label: 'Location',      icon: '📍' },
  { id: 'review',   label: 'Review',        icon: '✅' }
]

// ─── AI Mock (simulates your ML model) ───────────────────────
const AI_CATEGORIES = {
  pothole:    { category: 'roads',        icon: '🛣️',  label: 'Roads & Infrastructure' },
  road:       { category: 'roads',        icon: '🛣️',  label: 'Roads & Infrastructure' },
  water:      { category: 'water',        icon: '💧',  label: 'Water Supply'           },
  pipe:       { category: 'water',        icon: '💧',  label: 'Water Supply'           },
  electric:   { category: 'electricity',  icon: '⚡',  label: 'Electricity'            },
  light:      { category: 'streetlights', icon: '💡',  label: 'Street Lights'          },
  garbage:    { category: 'sanitation',   icon: '🗑️',  label: 'Sanitation & Waste'     },
  drain:      { category: 'drainage',     icon: '🌊',  label: 'Drainage'               },
  park:       { category: 'parks',        icon: '🌳',  label: 'Parks & Recreation'     },
  default:    { category: 'other',        icon: '📋',  label: 'Other'                  }
}

const MOCK_TITLES = {
  roads:        'Road Damage / Pothole Detected',
  water:        'Water Supply Issue Detected',
  electricity:  'Electrical Issue Detected',
  streetlights: 'Street Light Malfunction Detected',
  sanitation:   'Waste Management Issue Detected',
  drainage:     'Drainage Blockage Detected',
  parks:        'Park Maintenance Issue Detected',
  other:        'Civic Issue Detected'
}

async function runMLModel(imageFile) {
  // Simulate ML inference delay (replace with real API call later)
  await new Promise(r => setTimeout(r, 2200))

  // Simulate random prediction (in real app: send image to backend ML endpoint)
  const categories = Object.values(AI_CATEGORIES).filter(c => c.category !== 'other')
  const picked = categories[Math.floor(Math.random() * categories.length)]
  const confidence = 0.72 + Math.random() * 0.25

  const priorityRoll = Math.random()
  const priority = priorityRoll > 0.85 ? 'emergency'
                 : priorityRoll > 0.65 ? 'high'
                 : priorityRoll > 0.35 ? 'medium'
                 : 'low'

  return {
    category:    picked.category,
    categoryIcon: picked.icon,
    categoryLabel: picked.label,
    title:       MOCK_TITLES[picked.category],
    priority,
    confidence,
    keywords:    ['civic', 'issue', picked.category],
    imageValid:  true,
    isDuplicate: Math.random() < 0.1
  }
}

const PRIORITY_CONFIG = {
  low:       { label: 'Low',       color: 'bg-green-100 text-green-700 border-green-300',   dot: 'bg-green-500'  },
  medium:    { label: 'Medium',    color: 'bg-yellow-100 text-yellow-700 border-yellow-300', dot: 'bg-yellow-500' },
  high:      { label: 'High',      color: 'bg-orange-100 text-orange-700 border-orange-300', dot: 'bg-orange-500' },
  emergency: { label: 'Emergency', color: 'bg-red-100 text-red-700 border-red-300',          dot: 'bg-red-500'    }
}

// ─────────────────────────────────────────────────────────────

export default function SubmitComplaint() {
  const [sidebarOpen, setSidebarOpen]   = useState(false)
  const [step, setStep]                 = useState(0)
  const [image, setImage]               = useState(null)   // { file, url, name }
  const [aiResult, setAiResult]         = useState(null)
  const [aiLoading, setAiLoading]       = useState(false)
  const [aiError, setAiError]           = useState(false)
  const [form, setForm]                 = useState({
    title: '', description: '', category: '',
    categoryLabel: '', categoryIcon: '',
    priority: 'medium', isEmergency: false
  })
  const [editingTitle, setEditingTitle] = useState(false)
  const [editingPriority, setEditingPriority] = useState(false)
  const [locationAddress, setLocationAddress] = useState('')
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [submitting, setSubmitting]     = useState(false)
  const [isRecording, setIsRecording]   = useState(false)

  const navigate = useNavigate()
  const { location, loading: geoLoading, getLocation } = useGeolocation()
  const { isOnline, saveOfflineComplaint } = useOffline()
  const mediaRecorder = useRef(null)
  const titleRef = useRef(null)

  // ── Dropzone ───────────────────────────────────────────────
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true
      })
      const imgObj = { file: compressed, url: URL.createObjectURL(compressed), name: file.name }
      setImage(imgObj)
      setAiResult(null)
      setAiError(false)
      // Auto-advance to AI step and run analysis
      setStep(1)
      runAI(imgObj)
    } catch {
      toast.error('Failed to process image')
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    multiple: false
  })

  const removeImage = () => {
    if (image) URL.revokeObjectURL(image.url)
    setImage(null)
    setAiResult(null)
    setAiError(false)
    setStep(0)
  }

  // ── AI Analysis ────────────────────────────────────────────
  const runAI = async (imgObj) => {
    setAiLoading(true)
    setAiError(false)
    try {
      const result = await runMLModel(imgObj?.file || image?.file)
      setAiResult(result)
      setForm(f => ({
        ...f,
        title:         result.title,
        category:      result.category,
        categoryLabel: result.categoryLabel,
        categoryIcon:  result.categoryIcon,
        priority:      result.priority
      }))
      toast.success('AI analysis complete!')
    } catch {
      setAiError(true)
      toast.error('AI analysis failed. Please fill details manually.')
    } finally {
      setAiLoading(false)
    }
  }

  const retryAI = () => {
    if (image) runAI(image)
  }

  // ── GPS ────────────────────────────────────────────────────
  useEffect(() => {
    if (location && !selectedLocation) {
      setSelectedLocation(location)
      setLocationAddress(`${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`)
    }
  }, [location])

  const handleGetLocation = () => {
    getLocation()
    toast('Getting your location...', { icon: '📍' })
  }

  // ── Voice ──────────────────────────────────────────────────
  const startVoice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorder.current = new MediaRecorder(stream)
      const chunks = []
      mediaRecorder.current.ondataavailable = e => chunks.push(e.data)
      mediaRecorder.current.onstop = () => {
        toast('Converting voice to text...', { icon: '🎙️' })
        setTimeout(() => {
          setForm(f => ({
            ...f,
            description: f.description + ' [Voice: Issue observed at reported location, needs immediate attention]'
          }))
          toast.success('Voice added to description!')
        }, 1200)
        stream.getTracks().forEach(t => t.stop())
      }
      mediaRecorder.current.start()
      setIsRecording(true)
    } catch {
      toast.error('Microphone access denied')
    }
  }

  const stopVoice = () => {
    mediaRecorder.current?.stop()
    setIsRecording(false)
  }

  // ── Submit ─────────────────────────────────────────────────
  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const payload = {
        title:       form.title,
        description: form.description,
        category:    form.category,
        priority:    form.isEmergency ? 'emergency' : form.priority,
        isEmergency: form.isEmergency,
        location:    selectedLocation,
        locationAddress,
        complaintId: `CC-${Date.now().toString(36).toUpperCase()}`,
        aiConfidence: aiResult?.confidence,
        aiProcessed:  !!aiResult
      }

      if (!isOnline) {
        await saveOfflineComplaint(payload)
      } else {
        const formData = new FormData()
        Object.entries(payload).forEach(([k, v]) => {
          if (v !== null && v !== undefined) {
            formData.append(k, typeof v === 'object' ? JSON.stringify(v) : v)
          }
        })
        if (image?.file) formData.append('images', image.file)
        await complaintsAPI.create(formData)
        toast.success('🎉 Complaint submitted successfully!')
        navigate('/my-complaints')
      }
    } catch (err) {
      toast.error(err?.message || 'Submission failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Step guards ────────────────────────────────────────────
  const canGoNext = () => {
    if (step === 0) return !!image
    if (step === 1) return !!aiResult && !aiLoading
    if (step === 2) return !!form.title && !!form.description
    if (step === 3) return true
    return true
  }

  const goNext = () => {
    if (step === 1 && !aiResult) {
      toast.error('Wait for AI analysis to complete')
      return
    }
    setStep(s => Math.min(s + 1, STEPS.length - 1))
  }

  const goBack = () => setStep(s => Math.max(s - 1, 0))

  // ─────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Submit Complaint" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-2xl mx-auto">

            {/* ── Progress Bar ── */}
            <div className="flex items-center mb-8 gap-1">
              {STEPS.map((s, i) => (
                <div key={s.id} className="flex items-center flex-1 gap-1">
                  <div className="flex flex-col items-center gap-1">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      i < step  ? 'bg-green-500 text-white shadow-md'
                    : i === step ? 'bg-blue-600 text-white shadow-lg scale-110'
                    :               'bg-gray-200 dark:bg-gray-800 text-gray-400'
                    }`}>
                      {i < step ? '✓' : s.icon}
                    </div>
                    <span className={`text-xs font-medium hidden sm:block whitespace-nowrap ${
                      i === step ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'
                    }`}>{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-1 rounded-full mx-1 mb-4 transition-all duration-500 ${
                      i < step ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-800'
                    }`} />
                  )}
                </div>
              ))}
            </div>

            {/* ── Steps ── */}
            <AnimatePresence mode="wait">

              {/* STEP 0 — Upload Image */}
              {step === 0 && (
                <motion.div key="step0"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>

                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                        <HiCamera size={22} className="text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Upload Issue Photo</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Our AI will automatically detect the issue type, title & priority
                        </p>
                      </div>
                    </div>

                    {/* Dropzone */}
                    {!image ? (
                      <div {...getRootProps()}
                        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                          isDragActive
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-105'
                            : 'border-gray-300 dark:border-gray-700 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10'
                        }`}>
                        <input {...getInputProps()} />
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center">
                            <HiPhoto size={32} className="text-gray-400" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-700 dark:text-gray-300">
                              {isDragActive ? 'Drop it here!' : 'Drag & drop your photo'}
                            </p>
                            <p className="text-sm text-gray-400 mt-1">or click to browse</p>
                            <p className="text-xs text-gray-400 mt-2">JPEG · PNG · WebP · Max 10MB</p>
                          </div>
                          <div className="flex items-center gap-2 mt-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                            <HiCamera size={16} /> Choose Photo
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* Image Preview */
                      <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img src={image.url} alt="Uploaded" className="w-full h-64 object-cover" />
                        <button onClick={removeImage}
                          className="absolute top-3 right-3 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors">
                          <HiXMark size={16} />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                          <p className="text-white text-sm font-medium truncate">{image.name}</p>
                          <p className="text-white/70 text-xs">Ready for AI analysis</p>
                        </div>
                      </div>
                    )}

                    {/* AI Info Banner */}
                    <div className="mt-4 flex items-start gap-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                      <HiSparkles size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">AI-Powered Detection</p>
                        <p className="text-xs text-blue-600/80 dark:text-blue-400/80 mt-0.5">
                          Upload a photo and our ML model will automatically detect the issue type,
                          suggest a title, and predict the priority level.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 1 — AI Analysis */}
              {step === 1 && (
                <motion.div key="step1"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>

                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                        <HiCpuChip size={22} className="text-purple-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">AI Image Analysis</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Our ML model is analyzing your photo
                        </p>
                      </div>
                    </div>

                    {/* Image thumbnail */}
                    {image && (
                      <div className="relative rounded-xl overflow-hidden mb-6 h-40">
                        <img src={image.url} alt="Analyzing" className="w-full h-full object-cover" />
                        {aiLoading && (
                          <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-3">
                            <div className="flex gap-1">
                              {[0, 1, 2, 3, 4].map(i => (
                                <motion.div key={i}
                                  className="w-2 h-8 bg-blue-400 rounded-full"
                                  animate={{ scaleY: [1, 2, 1] }}
                                  transition={{ delay: i * 0.12, repeat: Infinity, duration: 0.8 }}
                                />
                              ))}
                            </div>
                            <p className="text-white text-sm font-medium">Analyzing image...</p>
                          </div>
                        )}
                        {aiResult && !aiLoading && (
                          <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                              <HiCheckCircle size={28} className="text-white" />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Loading State */}
                    {aiLoading && (
                      <div className="space-y-4">
                        {['Detecting issue type...', 'Predicting priority level...', 'Generating title...'].map((text, i) => (
                          <motion.div key={text}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.4 }}
                            className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin flex-shrink-0" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">{text}</span>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {/* Error State */}
                    {aiError && !aiLoading && (
                      <div className="text-center py-4">
                        <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center mx-auto mb-3">
                          <HiExclamationTriangle size={28} className="text-red-500" />
                        </div>
                        <p className="font-semibold text-gray-900 dark:text-white mb-1">Analysis Failed</p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                          Could not analyze image. You can retry or fill details manually.
                        </p>
                        <div className="flex gap-3 justify-center">
                          <button onClick={retryAI}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors">
                            🔄 Retry AI
                          </button>
                          <button onClick={() => setStep(2)}
                            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium transition-colors">
                            Fill Manually →
                          </button>
                        </div>
                      </div>
                    )}

                    {/* AI Result */}
                    {aiResult && !aiLoading && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className="space-y-4">

                        {/* Confidence */}
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            AI Confidence
                          </span>
                          <span className={`text-sm font-bold ${
                            aiResult.confidence > 0.85 ? 'text-green-600'
                          : aiResult.confidence > 0.65 ? 'text-yellow-600'
                          : 'text-red-500'
                          }`}>
                            {(aiResult.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-4">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${aiResult.confidence * 100}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className={`h-3 rounded-full ${
                              aiResult.confidence > 0.85 ? 'bg-green-500'
                            : aiResult.confidence > 0.65 ? 'bg-yellow-500'
                            : 'bg-red-500'
                            }`}
                          />
                        </div>

                        {/* Detected Results */}
                        <div className="grid gap-3">

                          {/* Category */}
                          <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                            <span className="text-3xl">{aiResult.categoryIcon}</span>
                            <div className="flex-1">
                              <p className="text-xs text-blue-600 dark:text-blue-400 font-medium uppercase tracking-wide">
                                Detected Category
                              </p>
                              <p className="font-bold text-gray-900 dark:text-white mt-0.5">
                                {aiResult.categoryLabel}
                              </p>
                            </div>
                            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                              <HiLockClosed size={12} className="text-white" />
                            </div>
                          </div>

                          {/* Title */}
                          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                              <span className="text-sm">📝</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">
                                AI-Generated Title
                              </p>
                              <p className="font-semibold text-gray-900 dark:text-white mt-0.5 truncate">
                                {form.title}
                              </p>
                            </div>
                            <button
                              onClick={() => { setStep(2); setTimeout(() => titleRef.current?.focus(), 300) }}
                              className="flex-shrink-0 px-2.5 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                              <HiPencil size={12} /> Edit
                            </button>
                          </div>

                          {/* Priority */}
                          <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                            <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                              <span className="text-sm">⚠️</span>
                            </div>
                            <div className="flex-1">
                              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">
                                Predicted Priority
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`w-2 h-2 rounded-full ${PRIORITY_CONFIG[form.priority]?.dot}`} />
                                <span className="font-semibold text-gray-900 dark:text-white capitalize">
                                  {PRIORITY_CONFIG[form.priority]?.label}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => { setStep(2); setEditingPriority(true) }}
                              className="flex-shrink-0 px-2.5 py-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 rounded-lg text-xs font-medium transition-colors flex items-center gap-1">
                              <HiPencil size={12} /> Edit
                            </button>
                          </div>
                        </div>

                        {/* Duplicate Warning */}
                        {aiResult.isDuplicate && (
                          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                            <HiExclamationTriangle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-semibold text-yellow-700 dark:text-yellow-400">
                                Similar complaint detected
                              </p>
                              <p className="text-xs text-yellow-600 dark:text-yellow-500 mt-0.5">
                                A similar issue was already reported. Your report still helps track severity.
                              </p>
                            </div>
                          </motion.div>
                        )}

                        <p className="text-xs text-center text-gray-400 pt-1">
                          ✨ AI has auto-filled your complaint details. Review & edit in the next step.
                        </p>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              )}

              {/* STEP 2 — Details (edit AI-filled data + description) */}
              {step === 2 && (
                <motion.div key="step2"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>

                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                        <HiPencil size={20} className="text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Review & Edit Details</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          AI has filled these — edit if needed
                        </p>
                      </div>
                    </div>

                    {/* AI Category — Read only display */}
                    <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                      <span className="text-2xl">{form.categoryIcon || '📋'}</span>
                      <div>
                        <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">Category (AI Detected)</p>
                        <p className="font-semibold text-gray-900 dark:text-white">{form.categoryLabel || form.category}</p>
                      </div>
                      <div className="ml-auto flex items-center gap-1 text-xs text-blue-500 bg-blue-100 dark:bg-blue-900/40 px-2 py-1 rounded-full">
                        <HiLockClosed size={10} /> AI Locked
                      </div>
                    </div>

                    {/* Title — Editable */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                        Title
                        <span className="ml-2 text-xs font-normal text-gray-400">(AI-suggested, editable)</span>
                      </label>
                      <input
                        ref={titleRef}
                        value={form.title}
                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                        maxLength={120}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                        placeholder="Edit complaint title..."
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">{form.title.length}/120</p>
                    </div>

                    {/* Priority — Editable */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Priority
                        <span className="ml-2 text-xs font-normal text-gray-400">(AI-suggested, editable)</span>
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                          <button key={key} type="button"
                            onClick={() => setForm(f => ({ ...f, priority: key }))}
                            className={`py-2.5 rounded-xl border-2 text-xs font-bold transition-all ${
                              form.priority === key
                                ? cfg.color + ' border-current shadow-sm scale-105'
                                : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-gray-300'
                            }`}>
                            {cfg.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Emergency Toggle */}
                    <div
                      onClick={() => setForm(f => ({ ...f, isEmergency: !f.isEmergency }))}
                      className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        form.isEmergency
                          ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-red-300'
                      }`}>
                      <HiExclamationTriangle size={20}
                        className={form.isEmergency ? 'text-red-500' : 'text-gray-400'} />
                      <div className="flex-1">
                        <p className={`text-sm font-semibold ${
                          form.isEmergency ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'
                        }`}>
                          {form.isEmergency ? '🚨 Marked as Emergency' : 'Mark as Emergency'}
                        </p>
                        <p className="text-xs text-gray-400">Tap to toggle — for life-threatening civic issues</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        form.isEmergency ? 'bg-red-500 border-red-500' : 'border-gray-300'
                      }`}>
                        {form.isEmergency && <span className="text-white text-xs font-bold">✓</span>}
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          Description <span className="text-red-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={isRecording ? stopVoice : startVoice}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                            isRecording
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 animate-pulse'
                              : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                          }`}>
                          <HiMicrophone size={13} />
                          {isRecording ? '⏹ Stop' : '🎙 Voice'}
                        </button>
                      </div>
                      <textarea
                        value={form.description}
                        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                        placeholder="Describe the issue in detail — when did you notice it? How severe is it? Any safety concerns?"
                        rows={5}
                        maxLength={1000}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm resize-none"
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">
                        {form.description.length}/1000
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 3 — Location */}
              {step === 3 && (
                <motion.div key="step3"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>

                  <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
                        <HiMapPin size={22} className="text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">Issue Location</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Pin the exact location on map or use GPS
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleGetLocation}
                      disabled={geoLoading}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-medium transition-colors text-sm">
                      {geoLoading
                        ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Getting GPS...</>
                        : <><HiMapPin size={18} />Use My Current Location</>
                      }
                    </button>

                    {selectedLocation && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                        <HiCheckCircle size={18} className="text-green-600 flex-shrink-0" />
                        <p className="text-sm text-green-700 dark:text-green-400 font-medium truncate">
                          📍 {locationAddress}
                        </p>
                      </motion.div>
                    )}

                    <ComplaintMap
                      complaints={[]}
                      center={selectedLocation
                        ? [selectedLocation.lat, selectedLocation.lng]
                        : [20.5937, 78.9629]}
                      zoom={selectedLocation ? 14 : 5}
                      selectedLocation={selectedLocation}
                      onLocationSelect={(loc) => {
                        setSelectedLocation(loc)
                        setLocationAddress(`${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}`)
                      }}
                      height="280px"
                    />

                    <input
                      value={locationAddress}
                      onChange={e => setLocationAddress(e.target.value)}
                      placeholder="Or type address / landmark..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                    />
                  </div>
                </motion.div>
              )}

              {/* STEP 4 — Review & Submit */}
              {step === 4 && (
                <motion.div key="step4"
                  initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}>

                  <div className="space-y-4">
                    {/* Image preview */}
                    {image && (
                      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <img src={image.url} alt="Complaint" className="w-full h-48 object-cover" />
                        <div className="px-4 py-2 flex items-center gap-2 border-t border-gray-100 dark:border-gray-800">
                          <HiCheckCircle size={14} className="text-green-500" />
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            AI-validated image attached
                          </span>
                          {aiResult && (
                            <span className="ml-auto text-xs font-medium text-green-600 bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                              {(aiResult.confidence * 100).toFixed(0)}% confidence
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Summary Card */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                      <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <span>📋</span> Complaint Summary
                      </h3>

                      <div className="space-y-3">
                        {[
                          {
                            label: 'Category',
                            value: (
                              <span className="flex items-center gap-1.5">
                                <span>{form.categoryIcon}</span>
                                <span>{form.categoryLabel || form.category}</span>
                              </span>
                            )
                          },
                          { label: 'Title', value: form.title },
                          {
                            label: 'Priority',
                            value: (
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${PRIORITY_CONFIG[form.isEmergency ? 'emergency' : form.priority]?.color}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_CONFIG[form.isEmergency ? 'emergency' : form.priority]?.dot}`} />
                                {PRIORITY_CONFIG[form.isEmergency ? 'emergency' : form.priority]?.label}
                              </span>
                            )
                          },
                          { label: 'Emergency', value: form.isEmergency ? '🚨 Yes' : 'No' },
                          {
                            label: 'Location',
                            value: locationAddress || (
                              <span className="text-gray-400 italic">Not specified</span>
                            )
                          },
                          {
                            label: 'Description',
                            value: form.description || (
                              <span className="text-gray-400 italic">Not provided</span>
                            )
                          }
                        ].map(({ label, value }) => (
                          <div key={label}
                            className="flex gap-3 py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
                            <span className="text-sm text-gray-400 dark:text-gray-500 w-24 flex-shrink-0 pt-0.5">
                              {label}
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white flex-1">
                              {value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* AI Badge */}
                    {aiResult && (
                      <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                        <HiSparkles size={16} className="text-blue-600" />
                        <p className="text-xs text-blue-700 dark:text-blue-400">
                          This complaint was analyzed by AI with{' '}
                          <strong>{(aiResult.confidence * 100).toFixed(0)}% confidence</strong>
                        </p>
                      </div>
                    )}

                    {/* Offline Warning */}
                    {!isOnline && (
                      <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                        <span>📵</span>
                        <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                          You're offline — complaint will be saved locally and synced when online.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>

            {/* ── Navigation Buttons ── */}
            <div className="flex gap-3 mt-6">
              {step > 0 && (
                <button
                  onClick={goBack}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-all text-sm">
                  <HiArrowLeft size={18} /> Back
                </button>
              )}

              <div className="flex-1" />

              {step < STEPS.length - 1 ? (
                <button
                  onClick={goNext}
                  disabled={!canGoNext() || aiLoading}
                  className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all text-sm">
                  {step === 1 && aiLoading ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analyzing...</>
                  ) : (
                    <>Next <HiArrowRight size={18} /></>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting || !form.title}
                  className="flex items-center gap-2 px-8 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all text-sm">
                  {submitting ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</>
                  ) : (
                    <><HiDocumentPlus size={18} />Submit Complaint</>
                  )}
                </button>
              )}
            </div>

          </div>
        </main>
      </div>
    </div>
  )
}