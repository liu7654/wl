import request from './request';

export const fetchAlerts = (params) =>
  request.get('/alerts', { params });

export const acknowledgeAlert = (id) =>
  request.post(`/alerts/${id}/acknowledge`);

export const muteAlert = (id, duration) =>
  request.post(`/alerts/${id}/mute`, { duration });
