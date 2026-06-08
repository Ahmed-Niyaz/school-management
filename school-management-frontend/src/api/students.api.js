import api from './axios';

export const getAllStudents = () =>
  api.get('/students');

export const getStudentById = (id) =>
  api.get(`/students/${id}`);

export const getStudentsBySection = (sectionId) =>
  api.get(`/students/section/${sectionId}`);

export const enrollStudent = (data) =>
  api.post('/students', data);

export const updateStudent = (id, data) =>
  api.put(`/students/${id}`, data);

export const deactivateStudent = (id) =>
  api.patch(`/students/${id}/deactivate`);

export const assignSection = (id, sectionId) =>
  api.patch(`/students/${id}/assign-section`, { sectionId });

export const createStudentLogin = (id, data) =>
  api.patch(`/students/${id}/create-account`, data);

export const getMyProfile = () =>
  api.get('/students/me');