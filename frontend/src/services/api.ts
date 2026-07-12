import axios from 'axios';
import type { AuthResponse, Vehicle } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ──────────────────────────────────────────────────────────────────
export const registerUser = (data: { name: string; email: string; password: string }) =>
  api.post<AuthResponse>('/api/auth/register', data).then((r) => r.data);

export const loginUser = (data: { email: string; password: string }) =>
  api.post<AuthResponse>('/api/auth/login', data).then((r) => r.data);

// ─── Vehicles ─────────────────────────────────────────────────────────────
export const getVehicles = () =>
  api.get<Vehicle[]>('/api/vehicles').then((r) => r.data);

export const searchVehicles = (params: {
  make?: string; model?: string; category?: string; minPrice?: number; maxPrice?: number;
}) => api.get<Vehicle[]>('/api/vehicles/search', { params }).then((r) => r.data);

export const createVehicle = (data: Omit<Vehicle, 'id' | 'createdAt'>) =>
  api.post<Vehicle>('/api/vehicles', data).then((r) => r.data);

export const updateVehicle = (id: number, data: Partial<Omit<Vehicle, 'id' | 'createdAt'>>) =>
  api.put<Vehicle>(`/api/vehicles/${id}`, data).then((r) => r.data);

export const deleteVehicle = (id: number) =>
  api.delete(`/api/vehicles/${id}`).then((r) => r.data);

export const purchaseVehicle = (id: number) =>
  api.post<Vehicle>(`/api/vehicles/${id}/purchase`).then((r) => r.data);

export const restockVehicle = (id: number, quantity: number) =>
  api.post<Vehicle>(`/api/vehicles/${id}/restock`, { quantity }).then((r) => r.data);
