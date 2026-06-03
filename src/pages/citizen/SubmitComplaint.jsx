import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import imageCompression from 'browser-image-compression'
import { submitComplaint } from '../../store/slices/complaintsSlice'
import { useGeolocation } from '../../hooks/useGeolocation'
import { useOffline } from '../../hooks/useOffline'
import { AI_MOCK } from '../../utils/aiUtils'
import { COMPLAINT_CATEGORIES, PRIORITY_LEVELS } from '../../utils/constants'
import Sidebar from '../../components/common/Sidebar'
import Navbar from '../../components/common/Navbar'
import ComplaintMap from '../../components/complaints/ComplaintMap'
import toast from 'react-hot-toast'
import {
  HiCamera, HiMapPin, HiMicrophone, HiCpuChip, HiExclamationTriangle,
  HiXMark, HiCheckCircle, HiArrowRight, HiArrowLeft, HiDocumentPlus, HiPhoto
} from 'react-icons/hi2'

const STEPS = ['Details', 'Location', 'Media', 'Review']

export default function SubmitComplaint() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    title: '', description: '', category: '', priority: 'medium',
    isEmergency: false, location: null, images: [], voiceText: ''
  })
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [duplicateWarning, setDuplicateWarning] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [locationAddress, setLocationAddress] = useState('')

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { location, loading: geoLoading, getLocation } = useGeolocation()
  const { isOnline, saveOfflineComplaint } = useOffline()
  const mediaRecorder = useRef(null)

  const setField = (key, val) => setForm(f => ({ ...f, [key]: val }))

  // Dropzone
  const onDrop = useCallback(async (acceptedFiles) => {
    const compressed = await Promise.all(
      acceptedFiles.map(async file => {
        try {
          const comp = await imageCompression(file, { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true })
          return { file: comp, url: URL.createObjectURL(comp), name: file.name }
        } catch { return { file, url: URL.createObjectURL(file), name: file.name } }
      })
    )
    setField('images', [...form.images, ...compressed].slice(0, 5))
    toast.success(`${acceptedFiles.length} image(s) added`)
  }, [form.images])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 5 - form.images.length
  })

  const removeImage = (i) => {
    const imgs = [...form.images]
    URL.revokeObjectURL(imgs[i].url)
    imgs.splice(i, 1)
    setField('images', imgs)
  }

  // GPS
  const handleGetLocation = async () => {
    getLocation()
    if (location) {
      setField('location', location)
      setLocationAddress(`${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`)
      toast.success('Location captured!')
    }
  }

  useEffect(() => {
    if (location && !form.location) {
      setField('location', location)
      setLocationAddress(`${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`)
    }
  }, [location])

  // AI Analysis
  const runAIAnalysis = async () => {
    if (!form.description) { toast.error('Add description for AI analysis'); return }
    setAiLoading(true)
    try {
      const [analysis, duplicate] = await Promise.all([
        AI_MOCK.analyzeComplaint(form.description, form.images[0]?.file),
        AI_MOCK.detectDuplicates(form.description, form.location)
      ])
      setAiResult(analysis)
      setDuplicateWarning(duplicate.isDuplicate)
      if (!form.category) setField('category', analysis.category)
      if (form.priority === 'medium') setField('priority', analysis.priority)
      toast.success('AI analysis complete!')
    } catch { toast.error('AI analysis failed') }
    finally { setAiLoading(false) }
  }

  // Voice
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaRecorder.current = new MediaRecorder(stream)
      const chunks = []
      mediaRecorder.current.ondataavailable = e => chunks.push(e.data)
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' })
        toast('Voice recorded! Converting...', { icon: '🎙️' })
        setTimeout(() => {
          const simulated = form.description + ' [voice: issue observed near location]'
          setField('description', simulated)
          toast.success('Voice converted to text!')
        }, 1500)
        stream.getTracks().forEach(t => t.stop())
      }
      mediaRecorder.current.start()
      setIsRecording(true)
    } catch { toast.error('Microphone access denied') }
  }

  const stopVoiceRecording = () => {
    mediaRecorder.current?.stop()
    setIsRecording(false)
  }

  // Submit
  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'images') v.forEach(img => formData.append('images', img.file))
        else if (k === 'location') formData.append('location', JSON.stringify(v))
        else formData.append(k, v)
      })
      formData.append('complaintId', `CC-${Date.now().toString(36).toUpperCase()}`)

      if (!isOnline) {
        await saveOfflineComplaint(form)
      } else {
        await dispatch(submitComplaint(formData)).unwrap()
        toast.success('Complaint submitted successfully!')
        navigate('/my-complaints')
      }
    } catch (err) {
      toast.error(err?.message || 'Submission failed')
    } finally { setSubmitting(false) }
  }

  const canProceed = () => {
    if (step === 0) return form.title && form.description && form.category
    if (step === 1) return true
    if (step === 2) return true
    return true
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        <Navbar onMenuClick={() => setSidebarOpen(true)} title="Submit Complaint" />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-2xl mx-auto">
            {/* Progress */}
            <div className="flex items-center gap-2 mb-8">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                    i < step ? 'bg-green-500 text-white' : i === step ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-800 text-gray-400'
                  }`}>
                    {i < step ? <HiCheckCircle size={16} /> : i + 1}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${i === step ? 'text-primary-600' : 'text-gray-400'}`}>{s}</span>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 rounded ${i < step ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
                  )}
                </div>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {/* STEP 0: Details */}
              {step === 0 && (
                <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="space-y-5">
                  <div className="card p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Complaint Details</h3>

                    {/* Emergency Toggle */}
                    <div className={`flex items-center gap-3 p-4 rounded-xl border-2 mb-5 cursor-pointer transition-all ${
                      form.isEmergency ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`} onClick={() => setField('isEmergency', !form.isEmergency)}>
                      <HiExclamationTriangle size={22} className={form.isEmergency ? 'text-red-500' : 'text-gray-400'} />
                      <div>
                        <p className={`font-medium text-sm ${form.isEmergency ? 'text-red-700 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
                          {form.isEmergency ? '🚨 Emergency Complaint Active' : 'Mark as Emergency'}
                        </p>
                        <p className="text-xs text-gray-400">For life-threatening or urgent civic issues</p>
                      </div>
                      <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        form.isEmergency ? 'bg-red-500 border-red-500' : 'border-gray-300'
                      }`}>
                        {form.isEmergency && <span className="text-white text-xs">✓</span>}
                      </div>
                    </div>

                    {/* Title */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Title <span className="text-red-500">*</span>
                      </label>
                      <input value={form.title} onChange={e => setField('title', e.target.value)}
                        placeholder="Brief description of the issue"
                        className="input-field" maxLength={100} />
                      <p className="text-xs text-gray-400 mt-1 text-right">{form.title.length}/100</p>
                    </div>

                    {/* Category */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                        Category <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {COMPLAINT_CATEGORIES.map(cat => (
                          <button key={cat.value} type="button"
                            onClick={() => setField('category', cat.value)}
                            className={`p-2.5 rounded-xl border-2 text-left transition-all ${
                              form.category === cat.value
                                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                            }`}>
                            <span className="text-lg block">{cat.icon}</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300 mt-1 block">{cat.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Priority */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Priority</label>
                      <div className="flex gap-2">
                        {Object.entries(PRIORITY_LEVELS).map(([key, { label, color }]) => (
                          <button key={key} type="button"
                            onClick={() => setField('priority', key)}
                            className={`flex-1 py-2 rounded-xl border-2 text-xs font-medium transition-all ${
                              form.priority === key ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-gray-700'
                            }`}>
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Description <span className="text-red-500">*</span>
                        </label>
                        <button type="button" onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                            isRecording ? 'bg-red-100 text-red-700 animate-pulse' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                          }`}>
                          <HiMicrophone size={14} />
                          {isRecording ? 'Stop' : 'Voice Input'}
                        </button>
                      </div>
                      <textarea value={form.description} onChange={e => setField('description', e.target.value)}
                        placeholder="Describe the issue in detail. What is the problem? When did you notice it? How severe is it?"
                        rows={5} className="input-field resize-none" maxLength={1000} />
                      <p className="text-xs text-gray-400 mt-1 text-right">{form.description.length}/1000</p>
                    </div>

                    {/* AI Analysis */}
                    <button type="button" onClick={runAIAnalysis} disabled={!form.description || aiLoading}
                      className={`mt-4 w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed text-sm font-medium transition-all ${
                        aiLoading ? 'border-primary-300 text-primary-400' : 'border-primary-400 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20'
                      }`}>
                      {aiLoading ? (
                        <><span className="w-4 h-4 border-2 border-primary-400 border-t-primary-600 rounded-full animate-spin" /> Analyzing...</>
                      ) : (
                        <><HiCpuChip size={18} /> Analyze with AI</>
                      )}
                    </button>

                    {/* AI Result */}
                    <AnimatePresence>
                      {aiResult && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="mt-4 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800">
                          <p className="text-sm font-medium text-primary-700 dark:text-primary-400 mb-2 flex items-center gap-2">
                            <HiCpuChip size={16} /> AI Analysis Result
                          </p>
                          <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                              <p className="text-gray-500">Predicted Category</p>
                              <p className="font-semibold text-gray-900 dark:text-white capitalize">{aiResult.category}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Priority Suggestion</p>
                              <p className="font-semibold text-gray-900 dark:text-white capitalize">{aiResult.priority}</p>
                            </div>
                            <div className="col-span-2">
                              <p className="text-gray-500">Confidence Score</p>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                  <div className="h-2 rounded-full bg-green-500 transition-all"
                                    style={{ width: `${aiResult.confidence * 100}%` }} />
                                </div>
                                <span className="font-bold text-green-600">{(aiResult.confidence * 100).toFixed(0)}%</span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                      {duplicateWarning && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800 flex items-start gap-2">
                          <HiExclamationTriangle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-yellow-700 dark:text-yellow-400">Possible Duplicate Detected</p>
                            <p className="text-xs text-yellow-600 mt-0.5">A similar complaint may already exist. You can still submit.</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}

              {/* STEP 1: Location */}
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="card p-6 space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Location</h3>

                  <button onClick={handleGetLocation} disabled={geoLoading}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-colors">
                    {geoLoading ? (
                      <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Getting GPS...</>
                    ) : (
                      <><HiMapPin size={18} /> Use My Current Location</>
                    )}
                  </button>

                  {(form.location || location) && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center gap-2">
                      <HiCheckCircle size={18} className="text-green-600" />
                      <p className="text-sm text-green-700 dark:text-green-400 font-medium">Location captured: {locationAddress}</p>
                    </div>
                  )}

                  <ComplaintMap
                    complaints={[]}
                    center={form.location ? [form.location.lat, form.location.lng] : [20.5937, 78.9629]}
                    zoom={form.location ? 14 : 5}
                    selectedLocation={form.location}
                    onLocationSelect={(loc) => {
                      setField('location', loc)
                      setLocationAddress(`${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`)
                    }}
                    height="320px"
                  />

                  <input value={locationAddress} onChange={e => setLocationAddress(e.target.value)}
                    placeholder="Or type address/area..."
                    className="input-field" />
                </motion.div>
              )}

              {/* STEP 2: Media */}
              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="card p-6 space-y-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white">Add Photos</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Upload up to 5 images. They'll be AI-validated.</p>

                  <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                    isDragActive ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-300 dark:border-gray-700 hover:border-primary-400'
                  }`}>
                    <input {...getInputProps()} />
                    <HiPhoto size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {isDragActive ? 'Drop images here' : 'Drag & drop or click to upload'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP up to 10MB each</p>
                  </div>

                  {form.images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                      <AnimatePresence>
                        {form.images.map((img, i) => (
                          <motion.div key={img.url} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }} className="relative aspect-square rounded-xl overflow-hidden group">
                            <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                            <button onClick={() => removeImage(i)}
                              className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full
                                flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <HiXMark size={12} />
                            </button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              )}

              {/* STEP 3: Review */}
              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="space-y-4">
                  <div className="card p-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Review & Submit</h3>
                    <div className="space-y-3">
                      {[
                        ['Title', form.title],
                        ['Category', COMPLAINT_CATEGORIES.find(c => c.value === form.category)?.label],
                        ['Priority', form.priority],
                        ['Location', locationAddress || 'Not specified'],
                        ['Photos', `${form.images.length} image(s) attached`],
                        ['Emergency', form.isEmergency ? '🚨 Yes' : 'No']
                      ].map(([label, value]) => (
                        <div key={label} className="flex items-start gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                          <span className="text-sm text-gray-500 dark:text-gray-400 w-24 flex-shrink-0">{label}</span>
                          <span className="text-sm font-medium text-gray-900 dark:text-white">{value || 'Not specified'}</span>
                        </div>
                      ))}
                    </div>

                    {!isOnline && (
                      <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
                        <p className="text-sm text-yellow-700 dark:text-yellow-400 font-medium">
                          📵 You're offline. Complaint will be saved locally and synced when online.
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex gap-3 mt-6">
              {step > 0 && (
                <button onClick={() => setStep(s => s - 1)}
                  className="btn-secondary flex items-center gap-2">
                  <HiArrowLeft size={18} /> Back
                </button>
              )}
              <div className="flex-1" />
              {step < STEPS.length - 1 ? (
                <button onClick={() => setStep(s => s + 1)} disabled={!canProceed()}
                  className="btn-primary flex items-center gap-2">
                  Next <HiArrowRight size={18} />
                </button>
              ) : (
                <button onClick={handleSubmit} disabled={submitting}
                  className="btn-primary flex items-center gap-2 px-8">
                  {submitting ? (
                    <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Submitting...</>
                  ) : (
                    <><HiDocumentPlus size={18} /> Submit Complaint</>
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

import { useEffect } from 'react'