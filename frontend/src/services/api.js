import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const cleanBaseUrl = rawBaseUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL: `${cleanBaseUrl}/api`,
  timeout: 60000, // 60 seconds for AI and cold-start requests
});

// Request interceptor: ensure FormData automatically sets multipart boundary
api.interceptors.request.use(
  (config) => {
    if (config.data instanceof FormData) {
      // Delete any manual Content-Type so browser/Axios sets multipart/form-data; boundary=...
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for resilient error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    let message = 'An unexpected error occurred.';
    let status = null;

    if (error.response) {
      status = error.response.status;
      const data = error.response.data;

      if (data && typeof data === 'object') {
        if (data.detail) {
          if (Array.isArray(data.detail)) {
            // Handle FastAPI validation error list
            message = data.detail.map((err) => `${err.loc?.join('.') || 'field'}: ${err.msg}`).join(', ');
          } else {
            message = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
          }
        } else if (data.message) {
          message = data.message;
        }
      }

      switch (status) {
        case 400:
          message = message || 'Invalid request parameters.';
          break;
        case 404:
          // Preserve a backend-provided message (e.g. "Portfolio with id x not found")
          // before falling back to a generic description.
          message = message || 'API endpoint or requested resource not found.';
          break;
        case 413:
          message = message || 'Uploaded file is too large. Maximum size is 10MB.';
          break;
        case 422:
          message = message || 'Invalid request data format.';
          break;
        case 429:
          message = message || 'AI request rate limit reached. Please try again in a few moments.';
          break;
        case 500:
          message = message || 'Server error while generating your portfolio.';
          break;
        case 502:
        case 503:
          message = message || 'AI Service temporarily unavailable. Please verify backend configuration.';
          break;
        default:
          break;
      }
    } else if (error.request) {
      // The request was made but no response was received (e.g. backend asleep or network error)
      message = 'Unable to connect to PortfolioForge server. Please try again in a moment.';
    } else {
      message = error.message || 'Network error occurred.';
    }

    const customError = new Error(message);
    customError.status = status;
    customError.originalError = error;
    return Promise.reject(customError);
  }
);

export default api;
