import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
  updateProfile: (data) => api.patch('/auth/profile', data),
  changePassword: (data) => api.patch('/auth/change-password', data),
};

export const employeeService = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.patch(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  getStats: () => api.get('/employees/stats'),
};

export const onboardingService = {
  getAll: (params) => api.get('/onboarding', { params }),
  getById: (id) => api.get(`/onboarding/${id}`),
  getByEmployee: (employeeId) => api.get(`/onboarding/employee/${employeeId}`),
  initiate: (employeeId) => api.post(`/onboarding/employee/${employeeId}`),
  advanceStage: (id, stageNumber, data) => api.patch(`/onboarding/${id}/stage/${stageNumber}/advance`, data),
  failStage: (id, stageNumber, data) => api.patch(`/onboarding/${id}/stage/${stageNumber}/fail`, data),
  retryStage: (id, stageNumber, data) => api.patch(`/onboarding/${id}/stage/${stageNumber}/retry`, data),
};

export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const analyticsService = {
  getDashboardStats: () => api.get('/analytics/dashboard'),
  getReport: (params) => api.get('/analytics/reports', { params }),
  getAuditLogs: (params) => api.get('/analytics/audit-logs', { params }),
};
