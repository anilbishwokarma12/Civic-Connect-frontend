export const adminAPI = {
  getDashboardStats: async () => {
    await new Promise(r => setTimeout(r, 500))
    return {
      data: {
        totalComplaints: 424, resolved: 380, pending: 28,
        inProgress: 16, emergency: 3, workers: 24,
        satisfactionRate: 94.8, avgResolutionDays: 3.2
      }
    }
  },

  getAnalytics: async (period = 'monthly') => {
    await new Promise(r => setTimeout(r, 600))
    return { data: { period, trends: [], categories: [] } }
  },

  getAIMonitorData: async () => {
    await new Promise(r => setTimeout(r, 400))
    return { data: { validations: [], avgConfidence: 0.91, totalProcessed: 424 } }
  },

  getChats: async (params = {}) => {
    await new Promise(r => setTimeout(r, 400))
    return { data: { chats: [] } }
  },

  sendAdminMessage: async (chatId, message) => {
    await new Promise(r => setTimeout(r, 300))
    return { data: { success: true } }
  },

  generateReport: async (type, params) => {
    await new Promise(r => setTimeout(r, 1000))
    const csv = 'Report Type,Date\n' + type + ',' + new Date().toISOString()
    const blob = new Blob([csv], { type: 'text/csv' })
    return { data: blob }
  },

  getHeatmapData: async () => {
    await new Promise(r => setTimeout(r, 400))
    return { data: [] }
  },

  bulkAction: async (action, ids) => {
    await new Promise(r => setTimeout(r, 800))
    return { data: { success: true, affected: ids.length } }
  }
}