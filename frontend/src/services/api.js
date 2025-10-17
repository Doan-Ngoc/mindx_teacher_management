import axios from 'axios'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' }
})

export const fetchTeachers = (page=1, limit=10) => api.get(`/teachers?page=${page}&limit=${limit}`)
export const createTeacher = (data) => api.post('/teachers', data)
export const fetchPositions = () => api.get('/teacher-positions')
export const createPosition = (data) => api.post('/teacher-positions', data)
export default api