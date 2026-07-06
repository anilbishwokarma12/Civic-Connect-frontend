import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { HiMapPin, HiClock, HiCamera } from 'react-icons/hi2'
import { StatusBadge, PriorityBadge } from './StatusBadge'
import { COMPLAINT_CATEGORIES } from '../../utils/constants'
import { timeAgo, truncate } from '../../utils/helpers'

const ComplaintCard = ({ 
  complaint, 
  showActions = false, 
  onAssign, 
  onApprove, 
  onReject 
}) => {
  const navigate = useNavigate()
  const cat = COMPLAINT_CATEGORIES.find(c => c.value === complaint.category)

  const handleClick = () => {
    // Navigate to the complaint detail page
    navigate(`/admin/complaints/${complaint._id}`)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -2 }}
      onClick={handleClick}
      className="card p-5 cursor-pointer hover:shadow-lg transition-all duration-300 group border border-gray-200 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-xl flex-shrink-0">
            {cat?.icon || '📋'}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm group-hover:text-primary-600 transition-colors truncate">
              {truncate(complaint.title, 60)}
            </h3>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{complaint.complaintId}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </div>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 leading-relaxed line-clamp-2">
        {truncate(complaint.description, 120)}
      </p>

      {/* Image Preview */}
      {complaint.images?.[0] && (
        <div className="mb-3 rounded-lg overflow-hidden h-32 bg-gray-100 dark:bg-gray-800">
          <img src={complaint.images[0]} alt="Complaint" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Meta */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center gap-3">
          {complaint.location?.address && (
            <span className="flex items-center gap-1">
              <HiMapPin size={13} />{truncate(complaint.location.address, 25)}
            </span>
          )}
          {complaint.images?.length > 0 && (
            <span className="flex items-center gap-1">
              <HiCamera size={13} />{complaint.images.length}
            </span>
          )}
        </div>
        <span className="flex items-center gap-1">
          <HiClock size={13} />{timeAgo(complaint.createdAt)}
        </span>
      </div>

      {/* Admin Actions */}
      {showActions && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-gray-800"
          onClick={e => e.stopPropagation()}>
          {complaint.status === 'pending' && (
            <>
              <button onClick={() => onApprove?.(complaint._id)}
                className="flex-1 py-1.5 text-xs font-medium bg-green-100 text-green-700 rounded-lg
                  hover:bg-green-200 transition-colors">
                ✅ Approve
              </button>
              <button onClick={() => onReject?.(complaint._id)}
                className="flex-1 py-1.5 text-xs font-medium bg-red-100 text-red-700 rounded-lg
                  hover:bg-red-200 transition-colors">
                ❌ Reject
              </button>
            </>
          )}
          {(complaint.status === 'approved' || complaint.status === 'pending') && !complaint.assignedWorker && (
            <button onClick={() => onAssign?.(complaint)}
              className="flex-1 py-1.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-lg
                hover:bg-purple-200 transition-colors">
              👷 Assign Worker
            </button>
          )}
          {complaint.status === 'assigned' && complaint.assignedWorker && (
            <div className="flex-1 text-center py-1.5 text-xs font-medium bg-purple-100 text-purple-700 rounded-lg">
              👷 Assigned to {complaint.assignedWorker.name}
            </div>
          )}
        </div>
      )}
    </motion.div>
  )
}

export default ComplaintCard