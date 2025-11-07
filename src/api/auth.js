import request from './request';

export const loginRequest = (data) =>
  request.post('/auth/login', data);

export const getUserInfo = () =>
  request.get('/auth/profile');

export const fetchPermissions = () =>
  request.get('/auth/permissions');
