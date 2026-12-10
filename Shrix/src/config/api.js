/**
 * Resolves the backend API base URL.
 * Uses VITE_API_BASE_URL when set (e.g., '/api' when served by Express or 'https://api.example.com/api'),
 * otherwise falls back to 'http://localhost:5000/api' matching v3 behavior.
 */
export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

/**
 * Resolves the Socket.IO server origin matching API_BASE.
 */
export const SOCKET_URL = import.meta.env.VITE_API_BASE_URL
  ? import.meta.env.VITE_API_BASE_URL.replace(/\/api\/?$/, '')
  : 'http://localhost:5000';
