import axios from 'axios';
import { toast } from 'react-hot-toast';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add interceptor to include token if exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add response interceptor to handle 401 errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.dispatchEvent(new Event('auth-update')); // Notify current window
            toast.error('Session expirée. Veuillez vous reconnecter.');

            // Optional: Redirect to login if not already there
            if (!window.location.pathname.includes('/login')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const authService = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data),
    getMe: () => api.get('/auth/me'),
};

export const searchService = {
    findSchedules: (params) => api.get('/search', { params }),
};

export const bookingService = {
    create: (data) => api.post('/bookings', data),
    getTravelerBookings: () => api.get('/bookings/my-bookings'),
    getBookingDetails: (id) => api.get(`/bookings/${id}`),
    cancelBooking: (id) => api.patch(`/bookings/${id}/cancel`),
};

export const agencyService = {
    getAgencyData: () => api.get('/agency'),
    createBus: (data) => api.post('/agency/buses', data),
    updateBus: (id, data) => api.put(`/agency/buses/${id}`, data),
    deleteBus: (id) => api.delete(`/agency/buses/${id}`),

    createRoute: (data) => api.post('/agency/routes', data),
    updateRoute: (id, data) => api.put(`/agency/routes/${id}`, data),
    deleteRoute: (id) => api.delete(`/agency/routes/${id}`),

    createSchedule: (data) => api.post('/agency/schedules', data),
    validateTicket: (token) => api.post('/bookings/validate', { qrToken: token }),
    confirmPayment: (id) => api.post('/bookings/confirm-payment', { bookingId: id }),
};

export const uploadService = {
    uploadProfile: (formData) => api.post('/upload/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    uploadAgencyLogo: (formData) => api.post('/upload/agency-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
};

export const reviewService = {
    // data = { agencyId, rating, comment }
    addReview: (data) => api.post('/reviews', data),
    
    // params = { page: 1, limit: 10 }
    getAgencyReviews: (agencyId, params) => api.get(`/reviews/agency/${agencyId}`, { params }),
    
    deleteReview: (id) => api.delete(`/reviews/${id}`),
};

export const publicService = {
    getAgency: (id) => api.get(`/public/agencies/${id}`),
    getAgencies: () => api.get('/public/agencies'),
    getAgencySchedules: (agencyId) => api.get(`/public/agencies/${agencyId}/schedules`),
};

export const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
    return `${baseUrl.replace('/api', '')}${path}`;
};

export default api;
