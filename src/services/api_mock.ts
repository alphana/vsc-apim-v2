import axios, { AxiosInstance, AxiosResponse } from 'axios';

// API'nin base URL'ini burada tanımlayın.
const BASE_URL = 'http://localhost:3000/api/v1';

// Axios istemcisini oluştur
const apiClient: AxiosInstance = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    // Gerekirse diğer ayarları ekleyin
});

// Generic HTTP metotlarını export et
export const get = <T>(url: string, config?: any): Promise<AxiosResponse<T>> =>
    apiClient.get<T>(url, config);

export const post = <T>(url: string, data?: any, config?: any): Promise<AxiosResponse<T>> =>
    apiClient.post<T>(url, data, config);

export const patch = <T>(url: string, data?: any, config?: any): Promise<AxiosResponse<T>> =>
    apiClient.patch<T>(url, data, config);

export const put = <T>(url: string, data?: any, config?: any): Promise<AxiosResponse<T>> =>
    apiClient.put<T>(url, data, config);

// 'delete' JavaScript'te rezerve bir kelime olduğu için 'deleteRequest' olarak dışa aktarıyoruz
export const deleteRequest = <T>(url: string, config?: any): Promise<AxiosResponse<T>> =>
    apiClient.delete<T>(url, config);
