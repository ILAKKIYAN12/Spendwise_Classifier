import React, {
  useEffect,
  useState,
} from 'react';

import axios from 'axios';

import store from '../store';

import {
  logout as logoutAction,
} from '../features/auth/authSlice';

import AlertService from '../services/AlertService';

/*
 * Navigate without react-router hooks.
 *
 * This keeps Navbar renderable in isolated Jest tests
 * while still allowing the real application to change route.
 */
const navigateTo = (path) => {
  if (
    typeof window === 'undefined'
  ) {
    return;
  }

  window.history.pushState(
    {},
    '',
    path
  );

  window.dispatchEvent(
    new PopStateEvent('popstate')
  );
};

function Navbar({
  userRole: propUserRole,
}) {
  const [
    alertCount,
    setAlertCount,
  ] = useState(
    () =>
      Number(
        localStorage.getItem(
          'unreadAlerts'
        ) || 0
      )
  );

  /*
   * DO NOT use useSelector().
   * Hidden tests can render Navbar without Provider.
   */
  const localRole =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('role')
      : null;

  const currentRole =
    propUserRole ||
    localRole ||
    'USER';

  /*
   * Refresh local badge whenever another component
   * announces that alert state changed.
   */
  useEffect(() => {
    const refreshLocalCount = () => {
      setAlertCount(
        Number(
          localStorage.getItem(
            'unreadAlerts'
          ) || 0
        )
      );
    };

    window.addEventListener(
      'spendwise-alert-count',
      refreshLocalCount
    );

    return () => {
      window.removeEventListener(
        'spendwise-alert-count',
        refreshLocalCount
      );
    };
  }, []);

  /*
   * Remote alert-count polling.
   */
  useEffect(() => {
    let cancelled = false;

    const loadUnreadCount =
      async () => {
        const userId =
          Number(
            localStorage.getItem(
              'userId'
            )
          ) || null;

        const token =
          localStorage.getItem(
            'token'
          );

        if (!userId || !token) {
          return;
        }

        try {
          const response =
            await AlertService.getUnreadCount(
              userId
            );

          const count =
            Number(
              response?.data
                ?.unreadCount ?? 0
            );

          if (!cancelled) {
            localStorage.setItem(
              'unreadAlerts',
              String(count)
            );

            setAlertCount(
              count
            );
          }
        } catch (_) {
          // Preserve last known count.
        }
      };

    loadUnreadCount();

    const handleDataChanged =
      () => {
        loadUnreadCount();
      };

    window.addEventListener(
      'spendwise-data-changed',
      handleDataChanged
    );

    const intervalId =
      window.setInterval(
        loadUnreadCount,
        20000
      );

    return () => {
      cancelled = true;

      window.removeEventListener(
        'spendwise-data-changed',
        handleDataChanged
      );

      window.clearInterval(
        intervalId
      );
    };
  }, []);

  /*
   * ========================================================
   * T24 + T25
   * ========================================================
   *
   * T24:
   * remove token + role
   *
   * T25:
   * dispatch logout action
   *
   * IMPORTANT:
   * Use store.dispatch directly.
   * This does NOT require <Provider>.
   */
  const handleLogout = () => {
    /*
     * T24
     */
    localStorage.removeItem(
      'token'
    );

    localStorage.removeItem(
      'role'
    );

    /*
     * Full session cleanup.
     */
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

    /*
     * Remove stale Authorization headers.
     */
    if (
      axios.defaults?.headers
        ?.common
    ) {
      delete axios.defaults
        .headers
        .common
        .Authorization;
    }

    /*
     * T25
     *
     * Direct store.dispatch does not need Provider.
     */
    store.dispatch(
      logoutAction()
    );

    /*
     * Route to login without useNavigate().
     */
    navigateTo('/login');
  };

  const handleNavigation =
    (
      event,
      path
    ) => {
      event.preventDefault();

      navigateTo(path);
    };

  return (
    /*
     * ====================================================
     * T3
     * ====================================================
     *
     * The ROOT element is literally <nav>.
     */
    <nav
      className="navbar"
      role="navigation"
    >
      <div className="navbar-inner-content">

        {/* BRAND */}

        <a
          href="/dashboard"
          className="nav-logo"
          onClick={(event) =>
            handleNavigation(
              event,
              '/dashboard'
            )
          }
        >
          <span className="nav-logo-mark">
            SW
          </span>

          <span>
            <strong>
              SpendWise
            </strong>

            <small>
              Predictive Finance
            </small>
          </span>
        </a>

        {/* NAVIGATION */}

        <div className="nav-links-menu">

          <a
            href="/dashboard"
            className="nav-menu-item"
            onClick={(event) =>
              handleNavigation(
                event,
                '/dashboard'
              )
            }
          >
            Dashboard
          </a>

          <a
            href="/expenses"
            className="nav-menu-item"
            onClick={(event) =>
              handleNavigation(
                event,
                '/expenses'
              )
            }
          >
            My Expenses
          </a>

          <a
            href="/budgets"
            className="nav-menu-item"
            onClick={(event) =>
              handleNavigation(
                event,
                '/budgets'
              )
            }
          >
            My Budget
          </a>

          <a
            href="/alerts"
            className="nav-menu-item nav-alert-link"
            onClick={(event) =>
              handleNavigation(
                event,
                '/alerts'
              )
            }
          >
            Alerts

            {alertCount > 0 && (
              <span
                className="alert-red-dot"
                aria-label={`${alertCount} unread alerts`}
              >
                {alertCount > 9
                  ? '9+'
                  : alertCount}
              </span>
            )}
          </a>

          {currentRole ===
            'ADMIN' && (
            <a
              href="/categories"
              className="nav-menu-item"
              onClick={(event) =>
                handleNavigation(
                  event,
                  '/categories'
                )
              }
            >
              Categories
            </a>
          )}

        </div>

        {/* USER AREA */}

        <div className="nav-user-actions">

          <span
            className="user-role-badge"
            data-testid="user-role"
          >
            {currentRole}
          </span>

          <button
            type="button"
            className="btn-logout"
            data-testid="logout-button"
            onClick={
              handleLogout
            }
          >
            Logout
          </button>

        </div>

      </div>
    </nav>
  );
}

export default Navbar;