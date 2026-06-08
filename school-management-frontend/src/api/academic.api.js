import api from './axios';

// Academic Years
export const getAcademicYears = () =>
  api.get('/academic-years');

export const getCurrentYear = () =>
  api.get('/academic-years/current');

export const createAcademicYear = (data) =>
  api.post('/academic-years', data);

export const updateAcademicYear = (id, data) =>
  api.put(`/academic-years/${id}`, data);

export const setCurrentYear = (id) =>
  api.patch(`/academic-years/${id}/set-current`);

// Classes
export const getAllClasses = () =>
  api.get('/classes');

export const createClass = (data) =>
  api.post('/classes', data);

export const updateClass = (id, data) =>
  api.put(`/classes/${id}`, data);

export const deleteClass = (id) =>
  api.delete(`/classes/${id}`);

export const addSubjectToClass = (classId, subjectId) =>
  api.post(`/classes/${classId}/subjects`, { subjectId });

export const removeSubjectFromClass = (classId, subjectId) =>
  api.delete(`/classes/${classId}/subjects/${subjectId}`);

// Subjects
export const getAllSubjects = () =>
  api.get('/subjects');

export const createSubject = (data) =>
  api.post('/subjects', data);

export const updateSubject = (id, data) =>
  api.put(`/subjects/${id}`, data);

export const deleteSubject = (id) =>
  api.delete(`/subjects/${id}`);

// Sections
export const getAllSections = (classId, yearId) => {
  const params = new URLSearchParams();
  if (classId) params.append('classId', classId);
  if (yearId)  params.append('yearId', yearId);
  return api.get(`/sections?${params.toString()}`);
};

export const getSectionById = (id) =>
  api.get(`/sections/${id}`);

export const createSection = (data) =>
  api.post('/sections', data);

export const updateSection = (id, data) =>
  api.put(`/sections/${id}`, data);

export const assignTeacherToSection = (id, teacherId) =>
  api.patch(`/sections/${id}/assign-teacher`, { teacherId });

export const deleteSection = (id) =>
  api.delete(`/sections/${id}`);

export const getClassById = (id) => api.get(`/classes/${id}`);