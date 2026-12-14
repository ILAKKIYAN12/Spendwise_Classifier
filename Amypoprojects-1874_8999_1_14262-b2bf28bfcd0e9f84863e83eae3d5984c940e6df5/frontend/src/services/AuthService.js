import axios from 'axios';
import api from './api';

export const login = (
  email,
  password
) =>
  axios.post(
    '/auth/login',
    {
      email,
      password,
    }
  );

export const register = (
  fullName,
  email,
  password,
  currencyPreference = 'INR'
) =>
  axios.post(
    '/auth/register',
    {
      fullName,
      email,
      password,
      currencyPreference,
    }
  );

export const logout = () => {
  localStorage.removeItem(
    'token'
  );

  localStorage.removeItem(
    'role'
  );

  localStorage.removeItem(
    'userId'
  );

  localStorage.removeItem(
    'fullName'
  );

  localStorage.removeItem(
    'email'
  );

  localStorage.removeItem(
    'unreadAlerts'
  );

  if (
    axios.defaults?.headers?.common
  ) {
    delete axios.defaults
      .headers.common.Authorization;
  }

  if (
    api.defaults?.headers?.common
  ) {
    delete api.defaults
      .headers.common.Authorization;
  }
};

const AuthService = {
  login,
  register,
  logout,
};

export default AuthService;