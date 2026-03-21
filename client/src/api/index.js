import { api } from './client';

// Auth
export const authApi = {
  signup:           (data) => api.post('/auth/signup', data),
  verifyEmail:      (data) => api.post('/auth/verify-email', data),
  login:            (data) => api.post('/auth/login', data),
  forgotPassword:   (data) => api.post('/auth/forgot-password', data),
  resetPassword:    (data) => api.post('/auth/reset-password', data),
  getProfile:       () => api.get('/auth/profile'),
  requestProfileOTP:() => api.post('/auth/profile/otp', {}),
  updateProfile:    (data) => api.put('/auth/profile', data),
  scheduleDelete:   (data) => api.post('/auth/delete/schedule', data),
  cancelDelete:     () => api.post('/auth/delete/cancel', {}),
};

// Scores
export const scoresApi = {
  getAll: () => api.get('/scores'),
  add: (data) => api.post('/scores', data),
  update: (id, data) => api.put(`/scores/${id}`, data),
  delete: (id) => api.delete(`/scores/${id}`),
};

// Charities
export const charitiesApi = {
  getAll:      (params = {}) => { const q = new URLSearchParams(params).toString(); return api.get(`/charities${q ? `?${q}` : ''}`); },
  getFeatured: () => api.get('/charities/featured'),
  getCategories:() => api.get('/charities/categories'),
  getOne:      (id) => api.get(`/charities/${id}`),
  select:      (data) => api.post('/charities/select', data),
  donate:      (data) => api.post('/charities/donate', data),
  create:      (formData) => api.post('/charities', formData),
  update:      (id, formData) => api.put(`/charities/${id}`, formData),
  delete:      (id) => api.delete(`/charities/${id}`),
};

// Subscriptions
export const subscriptionsApi = {
  getPlans:  () => api.get('/subscriptions/plans'),
  getStatus: () => api.get('/subscriptions/status'),
  activate:  (plan) => api.post('/subscriptions/activate', { plan }),
  cancel:    () => api.post('/subscriptions/cancel', {}),
};

// Draws
export const drawsApi = {
  getPublished: () => api.get('/draws/published'),
  getCurrent: () => api.get('/draws/current'),
  getMyParticipation: () => api.get('/draws/my-participation'),
  // Admin
  getAll: () => api.get('/draws'),
  configure: (data) => api.post('/draws', data),
  updateLogic: (id, logic) => api.put(`/draws/${id}/logic`, { logic }),
  simulate: (id) => api.post(`/draws/${id}/simulate`, {}),
  publish: (id) => api.post(`/draws/${id}/publish`, {}),
};

// Winners
export const winnersApi = {
  getMy: () => api.get('/winners/my'),
  submitProof: (drawId, formData) => api.post(`/winners/${drawId}/proof`, formData),
  // Admin
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return api.get(`/winners${q ? `?${q}` : ''}`);
  },
  verify: (drawId, winnerId, action) => api.put(`/winners/${drawId}/${winnerId}/verify`, { action }),
};

// Admin
export const adminApi = {
  getAnalytics:         () => api.get('/admin/analytics'),
  getUsers:             (params = {}) => { const q = new URLSearchParams(params).toString(); return api.get(`/admin/users${q ? `?${q}` : ''}`); },
  getUser:              (id) => api.get(`/admin/users/${id}`),
  updateUserScores:     (id, scores) => api.put(`/admin/users/${id}/scores`, { scores }),
  toggleUserStatus:     (id) => api.put(`/admin/users/${id}/toggle`, {}),
  updateUserSubscription:(id, data) => api.put(`/admin/users/${id}/subscription`, data),
};
