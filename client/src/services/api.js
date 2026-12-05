
import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

export const getWebsites = () => API.get('/websites');

export const addWebsite = (data) => API.post('/websites', data);

export const deleteWebsite = (id) => API.delete(`/websites/${id}`);

export const checkWebsite = (id) => API.post(`/websites/${id}/check`);

export const getWebsiteHistory = (id) => API.get(`/websites/${id}/history`);

export const explainWebsite = (id) => API.post(`/ai/explain/${id}`);

export default API;
