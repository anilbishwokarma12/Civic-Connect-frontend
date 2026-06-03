import { COMPLAINT_STATUS, PRIORITY_LEVELS } from '../../utils/constants'
import { getStatusColor, getPriorityColor } from '../../utils/helpers'

export const StatusBadge = ({ status }) => {
  const s = COMPLAINT_STATUS[status] || COMPLAINT_STATUS.pending
  return (
    <span className={`badge ${getStatusColor(status)}`}>
      <span className="mr-1">{s.icon}</span>{s.label}
    </span>
  )
}

export const PriorityBadge = ({ priority }) => {
  const p = PRIORITY_LEVELS[priority] || PRIORITY_LEVELS.medium
  return (
    <span className={`badge ${getPriorityColor(priority)}`}>
      {priority === 'emergency' && <span className="mr-1 animate-bounce">🚨</span>}
      {p.label}
    </span>
  )
}

export default StatusBadge