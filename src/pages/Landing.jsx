import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import {
  HiShieldCheck, HiCpuChip, HiMapPin, HiBolt, HiUsers,
  HiDocumentCheck, HiChartBar, HiArrowRight, HiBars3, HiXMark,
  HiCheckCircle, HiStar, HiPhone, HiEnvelope, HiQuestionMarkCircle
} from 'react-icons/hi2'
import { useState } from 'react'
import ThemeToggle from '../components/common/ThemeToggle'

const FEATURES = [
  { icon: HiCpuChip, title: 'AI-Powered Validation', desc: 'Smart image and text analysis automatically categorizes and prioritizes complaints with 95% accuracy.', color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30' },
  { icon: HiMapPin, title: 'Real-time Mapping', desc: 'GPS-enabled complaint tracking with live heatmaps and worker location visibility.', color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30' },
  { icon: HiBolt, title: 'Instant Notifications', desc: 'Socket.io powered real-time updates keep citizens informed at every step.', color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30' },
  { icon: HiUsers, title: 'Multi-Role System', desc: 'Separate dashboards for Citizens, Admins, and Workers with role-based access control.', color: 'text-green-600 bg-green-100 dark:bg-green-900/30' },
  { icon: HiDocumentCheck, title: 'Duplicate Detection', desc: 'AI prevents duplicate complaints saving government resources and improving efficiency.', color: 'text-red-600 bg-red-100 dark:bg-red-900/30' },
  { icon: HiChartBar, title: 'Advanced Analytics', desc: 'Comprehensive dashboards with charts, trends, and exportable reports.', color: 'text-teal-600 bg-teal-100 dark:bg-teal-900/30' }
]

const STATS = [
  { value: '50K+', label: 'Complaints Resolved' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '4.2hrs', label: 'Avg Response Time' },
  { value: '200+', label: 'Cities Covered' }
]

const STEPS = [
  { n: '01', title: 'Submit Complaint', desc: 'Report issues with photos, voice, or text. AI auto-detects category and priority.' },
  { n: '02', title: 'AI Validation', desc: 'Our AI validates the complaint, checks for duplicates, and assigns priority level.' },
  { n: '03', title: 'Admin Review', desc: 'Admin reviews, approves, and assigns the best available worker for the task.' },
  { n: '04', title: 'Resolution', desc: 'Worker resolves the issue with before/after photos. You rate the service!' }
]

const FAQS = [
  { q: 'How does AI categorize my complaint?', a: 'Our NLP engine analyzes your description and images to determine the most accurate category and priority level, with 95%+ accuracy.' },
  { q: 'Can I track my complaint in real-time?', a: 'Yes! You receive real-time notifications at every status change. You can also track via our map or complaint timeline.' },
  { q: 'What happens if I submit a duplicate?', a: 'Our AI detects duplicates and links them to existing complaints. Your report still helps track the severity of the issue.' },
  { q: 'How long does resolution take?', a: 'Typically 3-7 working days depending on priority. Emergency complaints are handled within 24 hours.' },
  { q: 'Is the app available offline?', a: 'Yes! Civic Connect is a PWA. You can submit complaints offline and they\'ll sync automatically when you reconnect.' }
]

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(null)
  const heroRef = useRef(null)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 500], [0, 150])

  const navLinks = ['Features', 'How it works', 'Stats', 'FAQ', 'Contact']

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-civic-teal rounded-xl flex items-center justify-center">
              <HiShieldCheck size={20} className="text-white" />
            </div>
            <span className="font-bold text-gray-900 dark:text-white text-lg">Civic Connect</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              <a key={link} href={`#${link.toLowerCase().replace(' ', '-')}`}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                {link}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link to="/login" className="hidden sm:block btn-secondary text-sm py-2 px-4">Login</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800">
              {menuOpen ? <HiXMark size={22} /> : <HiBars3 size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-4 py-4 space-y-2">
            {navLinks.map(link => (
              <a key={link} href={`#${link.toLowerCase().replace(' ', '-')}`}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm">
                {link}
              </a>
            ))}
          </motion.div>
        )}
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-mesh" />
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-civic-teal/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-100 dark:bg-primary-900/30
                  text-primary-700 dark:text-primary-400 rounded-full text-sm font-medium mb-6"
              >
                <HiCpuChip size={16} />
                <span>AI-Powered Civic Management</span>
              </motion.div>

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                Smart City.{' '}
                <span className="text-gradient">Smart</span>{' '}
                Solutions.
              </h1>

              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed max-w-xl">
                Civic Connect uses AI to streamline civic complaint management. Submit issues, track progress in real-time,
                and see your city improve — all from one intelligent platform.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/register">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="btn-primary flex items-center gap-2 text-base px-6 py-3">
                    Start Reporting <HiArrowRight size={18} />
                  </motion.div>
                </Link>
                <Link to="/login">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="btn-secondary flex items-center gap-2 text-base px-6 py-3">
                    Sign In
                  </motion.div>
                </Link>
              </div>

              <div className="flex items-center gap-4 mt-8">
                <div className="flex -space-x-2">
                  {['A', 'B', 'C', 'D'].map((l, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 border-2 border-white dark:border-gray-950
                      flex items-center justify-center text-xs font-medium text-primary-700 dark:text-primary-400">
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => <HiStar key={i} size={14} className="text-yellow-400 fill-yellow-400" />)}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">50,000+ resolved complaints</p>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
              style={{ y: heroY }} className="hidden lg:block">
              <div className="relative">
                <div className="card p-6 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white">Live Complaints</h3>
                    <span className="flex items-center gap-1.5 text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />Live
                    </span>
                  </div>
                  {[
                    { cat: '🛣️', title: 'Pothole on Main St', status: 'In Progress', priority: 'High' },
                    { cat: '💧', title: 'Water pipe leak', status: 'Assigned', priority: 'Emergency' },
                    { cat: '💡', title: 'Street light broken', status: 'Completed', priority: 'Medium' }
                  ].map((c, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                      <span className="text-2xl">{c.cat}</span>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{c.title}</p>
                        <span className="text-xs text-gray-500">{c.status}</span>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                        c.priority === 'Emergency' ? 'bg-red-100 text-red-700' :
                        c.priority === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                      }`}>{c.priority}</span>
                    </motion.div>
                  ))}
                  <div className="grid grid-cols-3 gap-3 pt-2">
                    {[['24', 'Active'], ['8', 'Resolved Today'], ['3', 'Emergency']].map(([n, l]) => (
                      <div key={l} className="text-center p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
                        <p className="text-xl font-bold text-primary-600">{n}</p>
                        <p className="text-xs text-gray-500">{l}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating badges */}
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute -top-4 -right-4 card p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🤖</span>
                    <div>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white">AI Confidence</p>
                      <p className="text-xs text-green-600 font-bold">94.8%</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 3.5 }}
                  className="absolute -bottom-4 -left-4 card p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">⚡</span>
                    <div>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white">Realtime Updates</p>
                      <p className="text-xs text-primary-600 font-bold">Connected</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }} className="text-center">
                <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-primary-200 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Powered by <span className="text-gradient">Intelligence</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Every feature is designed to make civic complaint management faster, smarter, and more transparent.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                whileHover={{ y: -4 }}
                className="card p-6 hover:shadow-lg transition-all duration-300">
                <div className={`w-12 h-12 rounded-2xl ${f.color} flex items-center justify-center mb-4`}>
                  <f.icon size={24} />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Four simple steps from complaint to resolution.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }} viewport={{ once: true }} className="text-center">
                <div className="relative inline-block mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary-600">{step.n}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 left-full w-full h-0.5 bg-gradient-to-r from-primary-200 to-transparent -translate-y-1/2 ml-2" />
                  )}
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Frequently Asked</h2>
          </motion.div>

          <div className="space-y-4">
            {FAQS.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="card overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left">
                  <span className="font-medium text-gray-900 dark:text-white pr-4">{faq.q}</span>
                  <motion.div animate={{ rotate: openFaq === i ? 45 : 0 }} transition={{ duration: 0.2 }}
                    className="text-gray-400 flex-shrink-0">
                    <HiQuestionMarkCircle size={20} />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {openFaq === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <p className="px-5 pb-5 text-sm text-gray-600 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-gray-800 pt-4">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="card p-12 text-center bg-gradient-to-br from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Ready to Transform Your City?
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-xl mx-auto">
              Join thousands of citizens and administrators already using Civic Connect.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/register">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="btn-primary flex items-center gap-2 text-base px-8 py-3.5">
                  Get Started Free <HiArrowRight size={18} />
                </motion.div>
              </Link>
              <a href="mailto:support@civicconnect.gov">
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="btn-secondary flex items-center gap-2 text-base px-8 py-3.5">
                  <HiEnvelope size={18} /> Contact Us
                </motion.div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black text-gray-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-civic-teal rounded-xl flex items-center justify-center">
                  <HiShieldCheck size={18} className="text-white" />
                </div>
                <span className="font-bold text-white">Civic Connect</span>
              </div>
              <p className="text-sm leading-relaxed">AI-powered civic complaint management for smarter, more responsive government.</p>
            </div>
            {[
              { title: 'Platform', links: ['Submit Complaint', 'Track Status', 'Analytics', 'AI Features'] },
              { title: 'Resources', links: ['Documentation', 'API Reference', 'Privacy Policy', 'Terms of Service'] },
              { title: 'Contact', links: ['support@civicconnect.gov', '1800-CIVIC-AI', 'Live Chat', 'Help Center'] }
            ].map(({ title, links }) => (
              <div key={title}>
                <h4 className="font-semibold text-white mb-4">{title}</h4>
                <ul className="space-y-2">
                  {links.map(link => (
                    <li key={link}><a href="#" className="text-sm hover:text-white transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2024 Civic Connect. All rights reserved.</p>
            <p className="text-sm flex items-center gap-1">Built with <span className="text-red-400">❤️</span> for better governance</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// Need AnimatePresence for FAQ
import { AnimatePresence } from 'framer-motion'