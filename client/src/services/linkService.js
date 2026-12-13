import api from './api';

export const getInviteCode = () => api.post('/auth/invite').then(r => r.data.invite_code);
export const getStudents = () => api.get('/user/students').then(r => r.data);
export const getChildren = () => api.get('/user/children').then(r => r.data);
export const getChildLogs = (id) => api.get(`/user/children/${id}/logs`).then(r => r.data);
export const linkChild = (code) => api.post('/user/children/link', { code }).then(r => r.data);
export const joinTeacher = (code) => api.post('/user/teachers/join', { code }).then(r => r.data);
export const getConnections = () => api.get('/user/connections').then(r => r.data);
export const removeConnection = ({ type, id }) => api.delete(`/user/connections/${type}/${id}`);
