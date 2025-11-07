import request from './request';

export const getReportSummary = (params) =>
  request.get('/reports/summary', { params });

export const getExceptionOrders = (params) =>
  request.get('/reports/exception-orders', { params });
