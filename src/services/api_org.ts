import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';


const BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!BASE_URL) {
    console.error("VITE_API_BASE_URL is not defined in environment variables.");
}

const api: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});


api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('authToken');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);


api.interceptors.response.use(
    (response: AxiosResponse) => {
        return response;
    },
    (error: AxiosError) => {
        const status = error.response?.status;

        if (status === 401) {
            console.error("Authentication Error: Token is invalid or expired.");
        }

        if (status && status >= 500) {
            console.error("Server Error:", error.response?.data);
        }

        return Promise.reject(error);
    }
);


export default api;