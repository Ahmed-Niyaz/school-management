import api from './axios';

export const login = (credentials) =>
  api.post('/auth/login', credentials);

export const registerAdmin = (data) =>
  api.post('/auth/register/admin', data);

export const registerTeacher = (data) =>
  api.post('/auth/register/teacher', data);

export const createStudentAccount = (data) =>
  api.post('/students', data);           // enrollment handles account creation

export const changePassword = (data) =>
  api.put('/auth/change-password', data);