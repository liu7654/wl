import request from './request';

export const getShipments = (params) =>
  request.get('/shipments', { params });

export const createShipment = (data) =>
  request.post('/shipments', data);

export const updateShipment = (id, data) =>
  request.put(`/shipments/${id}`, data);

export const deleteShipment = (id) =>
  request.delete(`/shipments/${id}`);
