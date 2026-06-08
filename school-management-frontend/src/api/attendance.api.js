import api from './axios';

export const markAttendance = (data) =>
  api.post('/attendance', data);

export const getSectionAttendance = (sectionId, date) =>
  api.get(`/attendance/section/${sectionId}?date=${date}`);

export const getSectionSummary = (sectionId, startDate, endDate) =>
  api.get(`/attendance/section/${sectionId}/summary?startDate=${startDate}&endDate=${endDate}`);

export const getStudentAttendance = (studentId, startDate, endDate) => {
  let url = `/attendance/student/${studentId}`;
  if (startDate && endDate) url += `?startDate=${startDate}&endDate=${endDate}`;
  return api.get(url);
};

export const getStudentSummary = (studentId, startDate, endDate) =>
  api.get(`/attendance/student/${studentId}/summary?startDate=${startDate}&endDate=${endDate}`);

export const updateAttendance = (id, data) =>
  api.put(`/attendance/${id}`, data);

export const getMyAttendance = () =>
  api.get('/attendance/me');

export const getMySummary = (startDate, endDate) =>
  api.get(`/attendance/me/summary?startDate=${startDate}&endDate=${endDate}`);

export const getTeachers = () => api.get('/teachers');