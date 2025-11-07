import request from './request';

export const fetchUsers = (params) =>
  request.get('/system/users', { params });

export const createUser = (data) =>
  request.post('/system/users', data);

export const updateUser = (id, data) =>
  request.put(`/system/users/${id}`, data);

export const resetUserPassword = (id) =>
  request.post(`/system/users/${id}/reset-password`);

export const fetchRoles = () =>
  request.get('/system/roles');

export const updateRolePermissions = (id, permissions) =>
  request.put(`/system/roles/${id}/permissions`, { permissions });

export const fetchOperationLogs = (params) =>
  request.get('/system/logs', { params });
