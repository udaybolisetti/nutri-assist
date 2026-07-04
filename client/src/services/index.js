import api from './api.js';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
};

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  updateWithImage: (id, formData) => api.put(`/users/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/users/${id}`),
  approve: (id, isApproved) => api.put(`/users/${id}/approve`, { isApproved }),
  updatePassword: (id, data) => api.put(`/users/${id}/password`, data),
};

export const clientService = {
  getAll: (params) => api.get('/clients', { params }),
  getById: (id) => api.get(`/clients/${id}`),
  getMe: () => api.get('/clients/me'),
  update: (id, data) => api.put(`/clients/${id}`, data),
  updateMe: (data) => api.put('/clients/me', data),
  assign: (id, dietitianId) => api.put(`/clients/${id}/assign`, { dietitianId }),
  delete: (id) => api.delete(`/clients/${id}`),
};

export const mealPlanService = {
  getAll: (params) => api.get('/meal-plans', { params }),
  getById: (id) => api.get(`/meal-plans/${id}`),
  getToday: () => api.get('/meal-plans/today'),
  create: (data) => api.post('/meal-plans', data),
  update: (id, data) => api.put(`/meal-plans/${id}`, data),
  delete: (id) => api.delete(`/meal-plans/${id}`),
};

export const progressService = {
  getAll: (params) => api.get('/progress', { params }),
  getSummary: () => api.get('/progress/summary'),
  log: (data) => api.post('/progress', data),
  update: (id, data) => api.put(`/progress/${id}`, data),
  delete: (id) => api.delete(`/progress/${id}`),
};

export const nutritionService = {
  getFoods: (params) => api.get('/nutrition/foods', { params }),
  calculate: (data) => api.post('/nutrition/calculate', data),
  calculateBMR: (data) => api.post('/nutrition/bmr', data),
};

export const analyticsService = {
  getAdminStats: () => api.get('/analytics/admin'),
  getDietitianStats: () => api.get('/analytics/dietitian'),
  getLogs: (params) => api.get('/analytics/logs', { params }),
};

export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  markRead: (ids) => api.put('/notifications/read', { ids }),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const appointmentService = {
  getAll: (params) => api.get('/appointments', { params }),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  delete: (id) => api.delete(`/appointments/${id}`),
};
