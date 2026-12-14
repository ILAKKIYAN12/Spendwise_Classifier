import axios from 'axios';
import api from './api';

const ExpenseService = {
  getAll: () =>
    axios.get('/expenses'),

  getById: (id) =>
    api.get(`/expenses/${id}`),

  getByUser: (userId) =>
    api.get(`/expenses/user/${userId}`),

  getByMonth: (
    userId,
    month
  ) =>
    axios.get(
      '/expenses/filter',
      {
        params: {
          userId,
          month,
        },
      }
    ),

  create: (expenseData) =>
    api.post(
      '/expenses',
      expenseData
    ),

  update: (
    id,
    expenseData
  ) =>
    api.put(
      `/expenses/${id}`,
      expenseData
    ),

  remove: (id) =>
    api.delete(
      `/expenses/${id}`
    ),
};

export default ExpenseService;