import { useState, useEffect } from 'react'
import localforage from 'localforage'
import toast from 'react-hot-toast'

export const useOffline = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [pendingComplaints, setPendingComplaints] = useState([])

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true)
      toast.success('Back online! Syncing pending data...')
      await syncPendingComplaints()
    }
    const handleOffline = () => {
      setIsOnline(false)
      toast.error('You are offline. Complaints will be saved locally.', { duration: 5000 })
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    loadPendingComplaints()

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const loadPendingComplaints = async () => {
    const pending = await localforage.getItem('pending_complaints') || []
    setPendingComplaints(pending)
  }

  const saveOfflineComplaint = async (complaint) => {
    const pending = await localforage.getItem('pending_complaints') || []
    const updated = [...pending, { ...complaint, id: Date.now(), offline: true }]
    await localforage.setItem('pending_complaints', updated)
    setPendingComplaints(updated)
    toast('Complaint saved offline. Will sync when online.', { icon: '💾' })
  }

  const syncPendingComplaints = async () => {
    const pending = await localforage.getItem('pending_complaints') || []
    if (pending.length === 0) return
    const { complaintsAPI } = await import('../api/complaints')
    const results = await Promise.allSettled(
      pending.map(c => {
        const form = new FormData()
        Object.entries(c).forEach(([k, v]) => { if (k !== 'id' && k !== 'offline') form.append(k, v) })
        return complaintsAPI.create(form)
      })
    )
    const failed = results.filter(r => r.status === 'rejected').length
    await localforage.removeItem('pending_complaints')
    setPendingComplaints([])
    if (failed === 0) toast.success('All pending complaints synced!')
    else toast.error(`${failed} complaints failed to sync`)
  }

  return { isOnline, pendingComplaints, saveOfflineComplaint }
}