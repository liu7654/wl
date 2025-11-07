import request from './request';

export const getWarehouses = (params) =>
  request.get('/warehouses', { params });

export const getWarehouseDetail = (id) =>
  request.get(`/warehouses/${id}`);

export const getWarehouseInventoryFlow = (params) =>
  request.get('/warehouses/inventory-flow', { params });
