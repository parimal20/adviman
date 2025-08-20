// Centralized app configuration
// Prefer environment variable when provided (CRA requires REACT_APP_ prefix)
export const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8000/api/v1';

// Helper to build API URLs
export const apiUrl = (path: string) => `${API_BASE.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
