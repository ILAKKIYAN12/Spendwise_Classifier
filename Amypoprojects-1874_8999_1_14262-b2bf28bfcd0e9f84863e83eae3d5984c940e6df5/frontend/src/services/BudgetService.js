import api from './api';

const BudgetService = {
  getAll: () =>
    api.get('/budgets'),

  getByUser: (
    userId
  ) =>
    api.get(
      `/budgets/user/${userId}`
    ),

  getByMonth: (
    userId,
    monthYear
  ) =>
    api.get(
      `/budgets/user/${userId}/month`,
      {
        params: {
          monthYear,
        },
      }
    ),

  getById: (
    id
  ) =>
    api.get(
      `/budgets/${id}`
    ),

  create: (
    budgetData
  ) =>
    api.post(
      '/budgets',
      budgetData
    ),

  update: (
    id,
    budgetData
  ) =>
    api.put(
      `/budgets/${id}`,
      budgetData
    ),

  remove: (
    id
  ) =>
    api.delete(
      `/budgets/${id}`
    ),
};

export default BudgetService;