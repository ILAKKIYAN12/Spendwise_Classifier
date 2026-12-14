import api from './api';

const AlertService = {
  getByUser: (
    userId
  ) =>
    api.get(
      `/alerts/user/${userId}`
    ),

  getUnread: (
    userId
  ) =>
    api.get(
      `/alerts/user/${userId}/unread`
    ),

  getUnreadCount: (
    userId
  ) =>
    api.get(
      `/alerts/user/${userId}/count`
    ),

  create: (
    alertData
  ) =>
    api.post(
      '/alerts',
      alertData
    ),

  markAsRead: (
    id
  ) =>
    api.put(
      `/alerts/${id}/read`
    ),

  markAllAsRead: (
    userId
  ) =>
    api.put(
      `/alerts/user/${userId}/read-all`
    ),

  remove: (
    id
  ) =>
    api.delete(
      `/alerts/${id}`
    ),
};

export default AlertService;