import { motion } from 'framer-motion'
import { COMPLAINT_STATUS } from '../../utils/constants'
import { formatDate } from '../../utils/helpers'
import { HiCheckCircle, HiClock, HiXCircle } from 'react-icons/hi2'

const ComplaintTimeline = ({ timeline = [] }) => {
  if (!timeline.length) return (
    <div className="text-center py-8 text-gray-400">
      <HiClock size={32} className="mx-auto mb-2 opacity-30" />
      <p className="text-sm">No timeline events yet</p>
    </div>
  )

  return (
    <div className="relative">
      <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-800" />
      <div className="space-y-6">
        {timeline.map((event, i) => {
          const status = COMPLAINT_STATUS[event.status]
          const isLast = i === timeline.length - 1
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="relative flex items-start gap-4"
            >
              <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-lg
                ${isLast ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                {status?.icon || '📋'}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900 dark:text-white text-sm">{status?.label || event.status}</h4>
                  <span className="text-xs text-gray-400">{formatDate(event.createdAt)}</span>
                </div>
                {event.notes && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{event.notes}</p>
                )}
                {event.updatedBy && (
                  <p className="text-xs text-gray-400 mt-1">by {event.updatedBy}</p>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default ComplaintTimeline