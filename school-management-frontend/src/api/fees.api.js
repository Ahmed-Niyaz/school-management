import api from './axios';

// Fee Structures
export const getFeeStructures = () =>
  api.get('/fee-structures');

export const getFeeStructuresByClass = (classId, yearId) =>
  api.get(`/fee-structures/class/${classId}?yearId=${yearId}`);

export const createFeeStructure = (data) =>
  api.post('/fee-structures', data);

export const updateFeeStructure = (id, data) =>
  api.put(`/fee-structures/${id}`, data);

export const deleteFeeStructure = (id) =>
  api.delete(`/fee-structures/${id}`);

// Payments
export const recordPayment = (data) =>
  api.post('/fee-payments', data);

export const getPaymentsByStudent = (studentId) =>
  api.get(`/fee-payments/student/${studentId}`);

export const getStudentFeeStatus = (studentId) =>
  api.get(`/fee-payments/student/${studentId}/status`);

export const getPaymentByReceipt = (receiptNumber) =>
  api.get(`/fee-payments/receipt/${receiptNumber}`);

export const getMyPayments = () =>
  api.get('/fee-payments/me');

export const getMyFeeStatus = () =>
  api.get('/fee-payments/me/status');