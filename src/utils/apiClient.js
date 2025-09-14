import axios from 'axios';

import config from '@/utils/config';
import logger from '@/utils/logger';

// Create an axios instance with default config
const apiClient = axios.create({
  baseURL: config.API_BASE_URL,
  timeout: config.API_TIMEOUT || 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for API calls
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request in development
    if (process.env.NODE_ENV === 'development') {
      logger.http(`API Request: ${config.method.toUpperCase()} ${config.url}`, {
        method: config.method,
        url: config.url,
        params: config.params,
        data: config.data,
      });
    }
    
    return config;
  },
  (error) => {
    logger.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for API calls
apiClient.interceptors.response.use(
  (response) => {
    // Log response in development
    if (process.env.NODE_ENV === 'development') {
      logger.http(
        `API Response: ${response.config.method.toUpperCase()} ${response.config.url} ${response.status}`,
        {
          status: response.status,
          data: response.data,
        }
      );
    }
    return response.data;
  },
  (error) => {
    // Handle response errors
    const errorResponse = {
      status: error.response?.status || 500,
      message: error.message,
      data: error.response?.data,
      config: {
        url: error.config?.url,
        method: error.config?.method,
      },
    };

    // Log the error
    logger.error('API Response Error:', errorResponse);

    // Handle specific status codes
    if (error.response) {
      // Server responded with a status other than 2xx
      switch (error.response.status) {
        case 401:
          // Handle unauthorized access
          if (typeof window !== 'undefined') {
            // Redirect to login or refresh token
            window.location.href = '/auth/login';
          }
          break;
        case 403:
          // Handle forbidden access
          break;
        case 404:
          // Handle not found
          break;
        case 429:
          // Handle rate limiting
          break;
        case 500:
          // Handle server error
          break;
        default:
          break;
      }
    } else if (error.request) {
      // Request was made but no response was received
      errorResponse.message = 'No response from server. Please check your connection.';
    }

    return Promise.reject(errorResponse);
  }
);

/**
 * Make an API request with error handling
 * @param {Object} options - Request options
 * @param {string} options.method - HTTP method (GET, POST, etc.)
 * @param {string} options.url - API endpoint URL
 * @param {Object} [options.data] - Request data
 * @param {Object} [options.params] - URL parameters
 * @param {Object} [options.headers] - Custom headers
 * @returns {Promise} - Resolves with response data or rejects with error
 */
const request = async (options) => {
  const response = await apiClient({
    method: options.method,
    url: options.url,
    data: options.data,
    params: options.params,
    headers: options.headers,
  });
  return response;
};

// Helper methods for common HTTP methods
const http = {
  get: (url, params, headers) =>
    request({ method: 'get', url, params, headers }),
  
  post: (url, data, headers) =>
    request({ method: 'post', url, data, headers }),
    
  put: (url, data, headers) =>
    request({ method: 'put', url, data, headers }),
    
  delete: (url, data, headers) =>
    request({ method: 'delete', url, data, headers }),
    
  patch: (url, data, headers) =>
    request({ method: 'patch', url, data, headers }),
};

export default http;
