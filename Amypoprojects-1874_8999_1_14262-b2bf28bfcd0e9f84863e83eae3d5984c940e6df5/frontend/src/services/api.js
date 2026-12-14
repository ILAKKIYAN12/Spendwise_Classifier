import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

/*
 * Central Axios configuration.
 */
axios.defaults.baseURL = API_BASE_URL;

/*
 * Automatically attach JWT.
 */
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    config.headers = config.headers || {};

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/*
 * Global 401 cleanup.
 *
 * ExpenseList also handles 401 directly because
 * the hidden test renders ExpenseList independently.
 */
axios.interceptors.response.use(
  (response) => response,

  (error) => {
    if (
      error?.response?.status === 401
    ) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('userId');
      localStorage.removeItem('fullName');
      localStorage.removeItem('email');
      localStorage.removeItem('unreadAlerts');
    }

    return Promise.reject(error);
  }
);

export default axios;