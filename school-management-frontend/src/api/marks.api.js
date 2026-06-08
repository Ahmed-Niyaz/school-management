import api from './axios';

// Exams
export const getExamsBySection = (sectionId) =>
  api.get(`/exams/section/${sectionId}`);

export const getExamById = (id) =>
  api.get(`/exams/${id}`);

export const createExam = (data) =>
  api.post('/exams', data);

export const updateExam = (id, data) =>
  api.put(`/exams/${id}`, data);

export const deleteExam = (id) =>
  api.delete(`/exams/${id}`);

// Marks
export const enterMarks = (examId, studentId, data) =>
  api.post(`/marks/exam/${examId}/student/${studentId}`, data);

export const getExamResults = (examId) =>
  api.get(`/marks/exam/${examId}/results`);

export const getStudentExamResult = (examId, studentId) =>
  api.get(`/marks/exam/${examId}/student/${studentId}`);

export const getReportCard = (studentId) =>
  api.get(`/marks/student/${studentId}/report-card`);

export const getMyReportCard = () =>
  api.get('/marks/me/report-card');

export const getMyExamResult = (examId) =>
  api.get(`/marks/me/exam/${examId}`);