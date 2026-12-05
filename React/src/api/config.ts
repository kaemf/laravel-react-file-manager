export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000/api/files'
).replace(/\/+$/, '');

export const IS_DEMO_MODE =
  (process.env.REACT_APP_DEMO_MODE || '').toLowerCase() === 'true';
