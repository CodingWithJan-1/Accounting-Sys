import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000', // Backend URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // Retrieve token from localStorage
  console.log(token)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; // Add token to Authorization header
  }
  return config;
});

export const login = async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
};

export const register = async (userData) => {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
};

export const fetchJournalEntries = async () => {
    const response = await api.get('/api/journal');
    return response.data;
};

export const createJournalEntry = async (entryData) => {
    const response = await api.post('/api/journal', entryData);
    return response.data;
};

export const fetchLedgerEntries = async () => {
    const response = await api.get('/api/ledger');
    return response.data;
};

export const fetchReports = async (reportType) => {
    const response = await api.get('/api/reports/' + reportType);
    return response.data;
};

export default api;

