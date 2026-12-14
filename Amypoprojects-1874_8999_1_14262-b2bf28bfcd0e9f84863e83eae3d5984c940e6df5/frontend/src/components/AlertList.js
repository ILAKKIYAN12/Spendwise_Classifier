import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import AlertService from '../services/AlertService';

const getUserId = () =>
  Number(
    localStorage.getItem(
      'userId'
    )
  ) || null;

const publishCount = (
  count
) => {
  localStorage.setItem(
    'unreadAlerts',
    String(count)
  );

  window.dispatchEvent(
    new Event(
      'spendwise-alert-count'
    )
  );
};

const isUnreadAlert = (
  alert
) =>
  !alert.isRead &&
  !alert.read;

function AlertList() {
  const [alerts, setAlerts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [errorMessage, setErrorMessage] =
    useState('');

  const userId =
    getUserId();

  const load = useCallback(
    async () => {
      if (!userId) {
        setAlerts([]);
        publishCount(0);
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMessage('');

      try {
        const response =
          await AlertService.getByUser(
            userId
          );

        const list =
          Array.isArray(
            response?.data
          )
            ? response.data.filter(
                (alert) =>
                  !alert.userId ||
                  Number(
                    alert.userId
                  ) === userId
              )
            : [];

        setAlerts(list);

        publishCount(
          list.filter(
            isUnreadAlert
          ).length
        );
      } catch (err) {
        setErrorMessage(
          err?.response?.data?.message ||
            'Unable to load alerts.'
        );
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    load();

    const timer =
      window.setInterval(
        load,
        15000
      );

    const handleDataChanged =
      () => load();

    window.addEventListener(
      'spendwise-data-changed',
      handleDataChanged
    );

    return () => {
      window.clearInterval(
        timer
      );

      window.removeEventListener(
        'spendwise-data-changed',
        handleDataChanged
      );
    };
  }, [load]);

  const markRead = async (
    id
  ) => {
    try {
      await AlertService.markAsRead(
        id
      );

      await load();
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          'Unable to update alert.'
      );
    }
  };

  const markAllRead = async () => {
    if (!userId) {
      return;
    }

    try {
      await AlertService.markAllAsRead(
        userId
      );

      await load();
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          'Unable to update alerts.'
      );
    }
  };

  const unread =
    alerts.filter(
      isUnreadAlert
    ).length;

  return (
    <main className="content-page alert-page">
      <section className="page-visual alert-visual">
        <div className="page-visual-copy">
          <span className="eyebrow">
            REAL-TIME ATTENTION
          </span>

          <h1>
            Alerts
          </h1>

          <p>
            Threshold-aware notifications keep
            important budget events visible before
            they become easy to miss.
          </p>
        </div>
      </section>

      <div className="content-container">
        <div className="page-toolbar">
          <div>
            <span className="section-label">
              NOTIFICATION CENTER
            </span>

            <h2>
              {unread
                ? `${unread} alert${
                    unread > 1
                      ? 's'
                      : ''
                  } need attention`
                : 'All caught up'}
            </h2>
          </div>

          {unread > 0 && (
            <button
              className="primary-button"
              onClick={
                markAllRead
              }
            >
              Mark all read
            </button>
          )}
        </div>

        {errorMessage && (
          <div className="status-banner error">
            {errorMessage}
          </div>
        )}

        <section className="panel-card">
          {loading ? (
            <div className="table-empty">
              Loading alerts…
            </div>
          ) : alerts.length ===
            0 ? (
            <div className="empty-alert-state">
              <div className="empty-icon">
                ✓
              </div>

              <h3>
                No active alerts
              </h3>

              <p>
                When a configured threshold is
                reached, it will appear here and
                the navigation badge will turn red.
              </p>
            </div>
          ) : (
            <div className="alert-list">
              {alerts.map(
                (alert) => {
                  const unreadAlert =
                    isUnreadAlert(
                      alert
                    );

                  return (
                    <article
                      className={`alert-card ${
                        unreadAlert
                          ? 'is-unread'
                          : ''
                      }`}
                      key={alert.id}
                    >
                      <div className="alert-icon">
                        !
                      </div>

                      <div className="alert-main">
                        <div className="alert-card-top">
                          <span className="alert-type">
                            {alert.type ||
                              'THRESHOLD_REACHED'}
                          </span>

                          {unreadAlert && (
                            <span className="unread-label">
                              <i />
                              UNREAD
                            </span>
                          )}
                        </div>

                        <h3>
                          {alert.message ||
                            `${
                              alert.category ||
                              'Category'
                            } budget threshold reached.`}
                        </h3>

                        <p>
                          {alert.category
                            ? `Category: ${alert.category}`
                            : 'SpendWise detected a budget event that deserves your attention.'}
                        </p>

                        <small>
                          {alert.createdAt
                            ? new Date(
                                alert.createdAt
                              ).toLocaleString(
                                'en-IN'
                              )
                            : 'Recent'}
                        </small>
                      </div>

                      {unreadAlert && (
                        <button
                          className="secondary-button"
                          onClick={() =>
                            markRead(
                              alert.id
                            )
                          }
                        >
                          Mark read
                        </button>
                      )}
                    </article>
                  );
                }
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default AlertList;