export const COMPLAINT_CATEGORIES = [
  { value: 'roads', label: 'Roads & Infrastructure', icon: '🛣️' },
  { value: 'water', label: 'Water Supply', icon: '💧' },
  { value: 'electricity', label: 'Electricity', icon: '⚡' },
  { value: 'sanitation', label: 'Sanitation & Waste', icon: '🗑️' },
  { value: 'streetlights', label: 'Street Lights', icon: '💡' },
  { value: 'parks', label: 'Parks & Recreation', icon: '🌳' },
  { value: 'noise', label: 'Noise Pollution', icon: '🔊' },
  { value: 'animals', label: 'Stray Animals', icon: '🐕' },
  { value: 'drainage', label: 'Drainage', icon: '🌊' },
  { value: 'other', label: 'Other', icon: '📋' }
]

export const COMPLAINT_STATUS = {
  pending: { label: 'Pending', color: 'yellow', icon: '⏳' },
  approved: { label: 'Approved', color: 'blue', icon: '✅' },
  rejected: { label: 'Rejected', color: 'red', icon: '❌' },
  assigned: { label: 'Assigned', color: 'purple', icon: '👷' },
  in_progress: { label: 'In Progress', color: 'orange', icon: '🔧' },
  completed: { label: 'Completed', color: 'green', icon: '🎉' }
}

export const PRIORITY_LEVELS = {
  low: { label: 'Low', color: 'green' },
  medium: { label: 'Medium', color: 'yellow' },
  high: { label: 'High', color: 'orange' },
  emergency: { label: 'Emergency', color: 'red' }
}

export const USER_ROLES = { CITIZEN: 'citizen', ADMIN: 'admin', WORKER: 'worker' }

export const AI_CATEGORIES = COMPLAINT_CATEGORIES.map(c => c.value)

export const SOCKET_EVENTS = {
  COMPLAINT_NEW: 'complaint:new',
  COMPLAINT_UPDATE: 'complaint:update',
  NOTIFICATION: 'notification',
  CHAT_MESSAGE: 'chat:message',
  WORKER_UPDATE: 'worker:update',
  DASHBOARD_UPDATE: 'dashboard:update'
}