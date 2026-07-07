// src/api/complaints.js
import api from './axios'

export const complaintsAPI = {
  analyzeImage: async (imageFile) => {
    try {
      const formData = new FormData()
      formData.append('image', imageFile)
      
      console.log('🤖 Sending image for AI analysis...')
      
      const response = await api.post('/citizen/complaints/analyze-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      console.log('✅ AI Analysis response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ AI Analysis error:', error.response?.data || error)
      throw error.response?.data || { message: 'Failed to analyze image' }
    }
  },

  // ── GET MY COMPLAINTS ──
  getMyComplaints: async (params = {}) => {
    try {
      // ✅ Ensure pagination params are properly formatted
      const queryParams = {
        page: params.page || 0,
        size: params.size || 50,
        sort: params.sort || 'newest'
      }
      
      console.log('📤 GET /citizen/complaints with params:', queryParams)
      
      const response = await api.get('/citizen/complaints', { params: queryParams })
      console.log('📤 GET /citizen/complaints response status:', response.status)
      console.log('📤 Response data structure:', Object.keys(response.data || {}))
      console.log('📤 Response data:', response.data)
      
      return response.data
    } catch (error) {
      console.error('❌ Get complaints error:', error.response?.data || error)
      // Return empty paginated response
      return { 
        data: { 
          complaints: { 
            content: [], 
            totalElements: 0,
            totalPages: 0,
            size: 50,
            number: 0
          } 
        } 
      }
    }
  },

  // ── GET STATS ──
  getStats: async () => {
    try {
      const response = await api.get('/citizen/complaints/stats')
      console.log('📊 GET /citizen/complaints/stats response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Get stats error:', error.response?.data || error)
      return { data: { total: 0, pending: 0, inProgress: 0, completed: 0 } }
    }
  },

  // ── SUBMIT COMPLAINT ──
  create: async (data) => {
    try {
      const token = localStorage.getItem('civic_token')
      console.log('🔑 Token present:', !!token)
      console.log('📤 POST /citizen/complaints data:', data)
      
      const response = await api.post('/citizen/complaints', data)
      console.log('✅ Complaint created:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ Create complaint error:', error.response?.data || error)
      console.error('❌ Error status:', error.response?.status)
      throw error.response?.data || { message: 'Failed to submit complaint' }
    }
  },

  // ── GET COMPLAINT BY ID ──
  getById: async (id) => {
    try {
      const response = await api.get(`/citizen/complaints/${id}`)
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch complaint' }
    }
  },

  // ── DELETE COMPLAINT ──
  delete: async (id) => {
    try {
      const response = await api.delete(`/citizen/complaints/${id}`)
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete complaint' }
    }
  },

  // ── UPDATE COMPLAINT ──
  update: async (id, data) => {
    try {
      const response = await api.put(`/citizen/complaints/${id}`, data)
      return response.data
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update complaint' }
    }
  }
}

export default complaintsAPI