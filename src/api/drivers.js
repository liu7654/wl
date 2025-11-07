import request from './request';

export const getDrivers = (params) =>
  request.get('/drivers', { params });

export const getVehicles = (params) =>
  request.get('/vehicles', { params });

export const assignDriverTask = (data) =>
  request.post('/drivers/assign', data);
