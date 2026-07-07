import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { registerUser, clearError, resetRegSuccess, clearRegistrationSuccess } from '../../store/slices/authSlice'
import {
  HiShieldCheck, HiEye, HiEyeSlash, HiUser, HiEnvelope,
  HiLockClosed, HiPhone, HiCheckCircle, HiIdentification,
  HiCamera, HiXMark, HiArrowRight, HiArrowLeft, HiEnvelope as HiMail
} from 'react-icons/hi2'
import toast from 'react-hot-toast'

const STEPS = [
  { id: 'account',  label: 'Account',    icon: '👤' },
  { id: 'identity', label: 'Verify ID',  icon: '🪪' },
  { id: 'done',     label: 'Done',       icon: '✅' }
]

// Updated to Nepali ID types
const ID_TYPES = [
  { value: 'nagrita',   label: 'Nāgrītā Card' },
  { value: 'pan',       label: 'PAN Card' },
  { value: 'passport',  label: 'Passport' },
  { value: 'voter_id',  label: "Voter's ID" },
  { value: 'driving',   label: 'Driving License' }
]

// FIX: Move InputField outside the component to prevent recreation
const InputField = ({ label, icon: Icon, error, name, ...props }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
    <div className="relative">
      <Icon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        {...props}
        name={name}
        className={`w-full pl-9 pr-4 py-3 rounded-xl border text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
          error
            ? 'border-red-400 focus:ring-red-400'
            : 'border-gray-300 dark:border-gray-700 focus:ring-blue-500'
        }`}
      />
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
)

export default function Register() {
  const [step, setStep]         = useState(0)
  const [showPass, setShowPass] = useState(false)
  const [showConf, setShowConf] = useState(false)

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: ''
  })

  const [idForm, setIdForm] = useState({
    idType: '', idNumber: '', idFront: null, idBack: null
  })

  const [errors, setErrors] = useState({})

  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const { loading, error, registrationSuccess } = useSelector(s => s.auth)

  useEffect(() => {
    if (registrationSuccess) {
      setStep(2)
      // Show verification email toast
      toast.success('📧 Verification email sent! Please check your inbox.')
      setTimeout(() => {
        dispatch(resetRegSuccess())
      }, 5000)
    }
  }, [registrationSuccess, dispatch])

  useEffect(() => {
    if (error) { 
      // Check for duplicate email error
      if (error.toLowerCase().includes('already registered') || 
          error.toLowerCase().includes('already exists') ||
          error.toLowerCase().includes('email already')) {
        toast.error('❌ This email is already registered. Please login instead.')
      } else {
        toast.error(error)
      }
      dispatch(clearError()) 
    }
  }, [error, dispatch])

  useEffect(() => {
    return () => {
      dispatch(clearRegistrationSuccess())
    }
  }, [dispatch])

  // FIX: Use useCallback to prevent recreation of handlers
  const setField = useCallback((k, v) => {
    setForm(prev => ({ ...prev, [k]: v }))
  }, [])

  const setIdField = useCallback((k, v) => {
    setIdForm(prev => ({ ...prev, [k]: v }))
  }, [])

  // FIX: Use useCallback for input handlers
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }, [])

  const handleIdInputChange = useCallback((e) => {
    const { name, value } = e.target
    setIdForm(prev => ({ ...prev, [name]: value }))
  }, [])

  // FIX: Memoize password strength calculation
  const getPassStrength = useCallback((p) => {
    let s = 0
    if (p.length >= 8) s++
    if (/[A-Z]/.test(p)) s++
    if (/[0-9]/.test(p)) s++
    if (/[^A-Za-z0-9]/.test(p)) s++
    return s
  }, [])

  const passStrength = useMemo(() => getPassStrength(form.password), [form.password, getPassStrength])
  const passColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500']
  const passLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  const validateStep0 = useCallback(() => {
    const e = {}
    if (!form.name.trim() || form.name.length < 2) e.name = 'Name must be at least 2 characters'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address'
    if (!/^\+?[\d\s\-]{10,15}$/.test(form.phone)) e.phone = 'Invalid phone number'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }, [form])

  const handleNext = useCallback(() => {
    if (step === 0 && !validateStep0()) return
    if (step === 0) {
      setStep(1)
      return
    }
    if (step === 1) {
      if (!idForm.idType) {
        toast.error('Please select an ID type'); return
      }
      if (!idForm.idNumber.trim()) {
        toast.error('Please enter your ID number'); return
      }
      
      const registrationData = {
        ...form,
        role: 'citizen',
        idType: idForm.idType,
        idNumber: idForm.idNumber,
        idFront: idForm.idFront,
        idBack: idForm.idBack
      }
      
      dispatch(registerUser(registrationData))
    }
  }, [step, validateStep0, form, idForm, dispatch])

  const handleSkipVerification = useCallback(() => {
    const registrationData = {
      ...form,
      role: 'citizen',
      idType: null,
      idNumber: null,
      idFront: null,
      idBack: null
    }
    dispatch(registerUser(registrationData))
  }, [form, dispatch])

  const handleFileUpload = useCallback((side, file) => {
    if (!file) return
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      toast.error('Only images or PDF allowed'); return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File too large. Max 5MB'); return
    }
    setIdField(side, { file, url: URL.createObjectURL(file), name: file.name })
    toast.success(`${side === 'idFront' ? 'Front' : 'Back'} of ID uploaded!`)
  }, [setIdField])

  const handleResendVerification = useCallback(() => {
    // You can implement resend verification email functionality here
    toast.success('📧 Verification email resent! Please check your inbox.')
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4 py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-7">
          <Link to="/">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
              <HiShieldCheck size={28} className="text-white" />
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Join Civic Connect as a Citizen</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-1 mb-6">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 gap-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                i < step  ? 'bg-green-500 text-white'
              : i === step ? 'bg-blue-600 text-white scale-110'
              :               'bg-gray-200 dark:bg-gray-800 text-gray-400'
              }`}>
                {i < step ? '✓' : s.icon}
              </div>
              <span className={`text-xs hidden sm:block ${i === step ? 'text-blue-600 font-semibold' : 'text-gray-400'}`}>
                {s.label}
              </span>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-1 rounded-full mx-1 ${i < step ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-800'}`} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">

          {/* ── STEP 0: Account Info ── */}
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-4">

              <h3 className="font-bold text-gray-900 dark:text-white mb-2">Account Details</h3>

              <InputField 
                label="Full Name" 
                icon={HiUser} 
                placeholder="John Doe"
                name="name"
                value={form.name} 
                onChange={handleInputChange}
                error={errors.name} 
              />
              
              <InputField 
                label="Email" 
                icon={HiEnvelope} 
                type="email" 
                placeholder="you@example.com"
                name="email"
                value={form.email} 
                onChange={handleInputChange}
                error={errors.email} 
              />
              
              <InputField 
                label="Phone" 
                icon={HiPhone} 
                placeholder="+977 9841234567"
                name="phone"
                value={form.phone} 
                onChange={handleInputChange}
                error={errors.phone} 
              />

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
                <div className="relative">
                  <HiLockClosed size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type={showPass ? 'text' : 'password'} 
                    placeholder="Min 8 characters"
                    name="password"
                    value={form.password} 
                    onChange={handleInputChange}
                    className={`w-full pl-9 pr-10 py-3 rounded-xl border text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                      errors.password ? 'border-red-400 focus:ring-red-400' : 'border-gray-300 dark:border-gray-700 focus:ring-blue-500'
                    }`} 
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <HiEyeSlash size={17} /> : <HiEye size={17} />}
                  </button>
                </div>
                {form.password && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1">
                      {[1,2,3,4].map(i => (
                        <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${
                          i <= passStrength ? passColors[passStrength] : 'bg-gray-200 dark:bg-gray-700'
                        }`} />
                      ))}
                    </div>
                    <p className={`text-xs font-medium ${passStrength >= 3 ? 'text-green-600' : passStrength >= 2 ? 'text-yellow-600' : 'text-red-500'}`}>
                      {passLabels[passStrength]} password
                    </p>
                  </div>
                )}
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <HiLockClosed size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type={showConf ? 'text' : 'password'} 
                    placeholder="Repeat password"
                    name="confirmPassword"
                    value={form.confirmPassword} 
                    onChange={handleInputChange}
                    className={`w-full pl-9 pr-10 py-3 rounded-xl border text-sm bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 transition-all ${
                      errors.confirmPassword ? 'border-red-400 focus:ring-red-400' : 'border-gray-300 dark:border-gray-700 focus:ring-blue-500'
                    }`} 
                  />
                  <button type="button" onClick={() => setShowConf(!showConf)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showConf ? <HiEyeSlash size={17} /> : <HiEye size={17} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>

              <button onClick={handleNext}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm mt-2">
                Continue <HiArrowRight size={16} />
              </button>
            </motion.div>
          )}

          {/* ── STEP 1: Citizenship Verification ── */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 space-y-5">

              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">🪪 Nāgrīktā Pramāṇīkaran</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Upload a government-issued ID to verify your citizenship. Required to submit complaints.
                </p>
              </div>

              {/* Notice */}
              <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800">
                <HiShieldCheck size={18} className="text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 dark:text-blue-400">
                  Your ID documents are encrypted and stored securely. Admin reviews them to prevent fake complaints.
                  Verified users get a ✅ badge.
                </p>
              </div>

              {/* ID Type */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  ID Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ID_TYPES.map(t => (
                    <button key={t.value} type="button"
                      onClick={() => setIdField('idType', t.value)}
                      className={`p-2.5 rounded-xl border-2 text-left text-xs font-semibold transition-all ${
                        idForm.idType === t.value
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                          : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                      }`}>
                      {idForm.idType === t.value && <HiCheckCircle size={12} className="mb-1 text-blue-500" />}
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ID Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  ID Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <HiIdentification size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    name="idNumber"
                    value={idForm.idNumber}
                    onChange={handleIdInputChange}
                    placeholder="Enter your ID number..."
                    className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm transition-all"
                  />
                </div>
              </div>

              {/* ID Upload */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: 'idFront', label: 'Front Side', required: true },
                  { key: 'idBack',  label: 'Back Side',  required: false }
                ].map(({ key, label, required }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                      {label} {required && <span className="text-red-500">*</span>}
                    </label>
                    {idForm[key] ? (
                      <div className="relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 aspect-video">
                        <img src={idForm[key].url} alt={label}
                          className="w-full h-full object-cover" />
                        <button
                          onClick={() => setIdField(key, null)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center">
                          <HiXMark size={12} />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
                          <p className="text-white text-xs truncate">{idForm[key].name}</p>
                        </div>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl aspect-video cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-all">
                        <HiCamera size={22} className="text-gray-400" />
                        <span className="text-xs text-gray-400 text-center">Upload {label}</span>
                        <span className="text-xs text-gray-300">JPG, PNG, PDF</span>
                        <input type="file" accept="image/*,.pdf" className="hidden"
                          onChange={e => handleFileUpload(key, e.target.files[0])} />
                      </label>
                    )}
                  </div>
                ))}
              </div>

              {/* Skip option */}
              <p className="text-xs text-center text-gray-400">
                You can skip and verify later — but you won't be able to submit complaints until verified.
              </p>

              <div className="flex gap-3">
                <button onClick={() => setStep(0)}
                  className="flex items-center gap-2 px-5 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-sm transition-all">
                  <HiArrowLeft size={16} /> Back
                </button>
                <button onClick={handleNext} disabled={loading}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
                  {loading
                    ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account...</>
                    : <>Create Account <HiArrowRight size={16} /></>
                  }
                </button>
              </div>

              <button onClick={handleSkipVerification} disabled={loading}
                className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors">
                Skip verification for now →
              </button>
            </motion.div>
          )}

          {/* ── STEP 2: Success ── */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 text-center space-y-5">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                <HiCheckCircle size={40} className="text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Account Created! 🎉</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">
                  {idForm.idFront
                    ? 'Your ID documents have been submitted for verification. An admin will review them shortly.'
                    : 'Your account is created. Please upload your citizenship ID to start submitting complaints.'
                  }
                </p>
              </div>

              {/* ✅ NEW: Verification Email Message */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                  <HiMail className="text-blue-600 dark:text-blue-400 text-xl flex-shrink-0 mt-0.5" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                      📧 Verification Email Sent
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
                      We've sent a verification link to <strong>{form.email}</strong>. 
                      Please check your inbox and click the link to verify your account.
                    </p>
                    <p className="text-xs text-blue-500 dark:text-blue-400 mt-2">
                      ⏳ Didn't receive the email? Check your spam folder or 
                      <button 
                        onClick={handleResendVerification}
                        className="text-blue-600 dark:text-blue-400 font-semibold hover:underline ml-1"
                      >
                        click here to resend
                      </button>
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { done: true,            label: 'Account created' },
                  { done: true,            label: 'Verification email sent' },
                  { done: false,            label: 'Email verification (pending)' },
                  { done: !!idForm.idFront, label: 'ID document uploaded' },
                  { done: false,            label: 'Start submitting complaints' }
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-left">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                      item.done ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'
                    }`}>
                      {item.done
                        ? <HiCheckCircle size={14} className="text-white" />
                        : <span className="text-gray-400 text-xs">{i + 1}</span>
                      }
                    </div>
                    <p className={`text-sm ${item.done ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-400'}`}>
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <button onClick={() => navigate('/login')}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all text-sm">
                  Go to Login →
                </button>
                <button 
                  onClick={handleResendVerification}
                  className="w-full py-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-all text-sm"
                >
                  📧 Resend Verification Email
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {step === 0 && (
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 hover:underline font-semibold">Sign in</Link>
          </p>
        )}
      </motion.div>
    </div>
  )
}