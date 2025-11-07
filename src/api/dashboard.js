import request from './request';

export const getDashboardOverview = () =>
  request.get('/dashboard/overview');

export const getOrderTrend = () =>
  request.get('/dashboard/order-trend');

export const getShipmentDistribution = () =>
  request.get('/dashboard/shipment-distribution');
