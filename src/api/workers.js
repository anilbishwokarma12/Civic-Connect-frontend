import api from './axios'

export const workersAPI = {
  getAll: (params) => api.get('/workers', { params }),
  getById: (id) => api.get(`/workers/${id}`),
  create: (data) => api.post('/workers', data),
  update: (id, data) => api.put(`/workers/${id}`, data),
  delete: (id) => api.delete(`/workers/${id}`),
  getAssignedTasks: (id) => api.get(`/workers/${id}/tasks`),
  updateTaskStatus: (taskId, data) => api.put(`/workers/tasks/${taskId}`, data),
  uploadProof: (taskId, data) => api.post(`/workers/tasks/${taskId}/proof`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getPerformance: (id) => api.get(`/workers/${id}/performance`),
  getAvailability: () => api.get('/workers/available')
}