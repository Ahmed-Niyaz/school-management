import api from './axios';

// List all teachers (admin only)
export const getTeachers = () => api.get('/teachers');

// Admin registers a new teacher — creates a login account + teacher profile
export const registerTeacher = (data) => api.post('/auth/register/teacher', data);
