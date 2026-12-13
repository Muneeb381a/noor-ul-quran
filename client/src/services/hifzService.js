import api from './api';

export const getLogs = (limit = 20) => api.get('/hifz/logs', { params: { limit } }).then(r => r.data);
export const getLogCount = () => api.get('/hifz/logs/count').then(r => r.data.total);
export const createLog = (data) => api.post('/hifz/logs', data).then(r => r.data);
export const updateLog = (id, data) => api.put(`/hifz/logs/${id}`, data).then(r => r.data);
export const deleteLog = (id) => api.delete(`/hifz/logs/${id}`);
export const getMistakes = () => api.get('/mistakes').then(r => r.data);
export const createMistake = (data) => api.post('/mistakes', data).then(r => r.data);
export const resolveMistake = (id) => api.put(`/mistakes/${id}/resolve`).then(r => r.data);
export const getProgress = () => api.get('/progress').then(r => r.data);
export const updateProgress = (surahNum, data) => api.put(`/progress/${surahNum}`, data).then(r => r.data);
export const getStreak = () => api.get('/progress/streak').then(r => r.data);
