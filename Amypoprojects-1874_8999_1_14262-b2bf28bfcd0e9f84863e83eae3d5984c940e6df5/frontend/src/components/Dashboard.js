import React from 'react';
import store from '../store';

/*
 * Navigate without requiring react-router's useNavigate().
 * This allows Dashboard to render safely inside isolated Jest tests.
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

function Dashboard(props) {
  /*
   * ============================================================
   * ADMIN ROLE LOGIC
   * ============================================================
   *
   * T6 / T7:
   * If isAdmin is explicitly supplied as a prop,
   * that value always wins.
   */
  let isAdmin = false;

  if (
    typeof props?.isAdmin ===
    'boolean'
  ) {
    isAdmin =
      props.isAdmin;
  } else {
    const localRole =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('role')
        : null;

    let reduxRole = null;

    try {
      reduxRole =
        store
          ?.getState()
          ?.auth
          ?.role ||
        null;
    } catch (_) {
      reduxRole = null;
    }

    isAdmin =
      reduxRole === 'ADMIN' ||
      localRole === 'ADMIN';
  }

  /*
   * ============================================================
   * USER NAME
   * ============================================================
   */
  let userName =
    typeof localStorage !== 'undefined'
      ? localStorage.getItem('fullName')
      : null;

  if (!userName) {
    try {
      const auth =
        store
          ?.getState()
          ?.auth;

      userName =
        auth?.fullName ||
        auth?.name ||
        auth?.user?.fullName ||
        auth?.user?.name ||
        null;
    } catch (_) {
      userName = null;
    }
  }

  userName =
    userName ||
    'Your Financial Workspace';

  /*
   * ============================================================
   * NAVIGATION
   * ============================================================
   */
  const openPage = (
    path
  ) => {
    navigateTo(path);
  };

  return (
    <main className="dashboard-page">

      {/* Background readability layer */}
      <div
        className="dashboard-overlay"
        aria-hidden="true"
      />

      <section className="dashboard-shell">

        {/* ======================================================
            HERO
            ====================================================== */}

        <header className="dashboard-intro">

          <span className="eyebrow">
            PERSONAL FINANCE COMMAND CENTER
          </span>

          <h1>
            Welcome, {userName}
          </h1>

          <p>
            Take control of everyday spending with
            predictive expense classification,
            monthly budget intelligence, and
            threshold-aware financial alerts.
          </p>

        </header>

        {/* ======================================================
            MAIN ACTION CARDS
            ====================================================== */}

        <div className="dashboard-card-grid">

          {/* ----------------------------------------------------
              MY EXPENSES
              ---------------------------------------------------- */}

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() =>
              openPage('/expenses')
            }
          >

            <div className="dashboard-card-top">
              <span className="dashboard-icon">
                ↗
              </span>

              <span className="card-mini-label">
                TRACK
              </span>
            </div>

            <div className="dashboard-card-content">

              <h2>
                My Expenses
              </h2>

              <p>
                Capture transactions, review your
                spending history, search records,
                and use predictive category assistance.
              </p>

            </div>

            <div className="dashboard-card-footer">

              <span>
                Open expense ledger
              </span>

              <span className="card-arrow">
                →
              </span>

            </div>

          </button>

          {/* ----------------------------------------------------
              MONTHLY BUDGET
              ---------------------------------------------------- */}

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() =>
              openPage('/budgets')
            }
          >

            <div className="dashboard-card-top">
              <span className="dashboard-icon">
                ◒
              </span>

              <span className="card-mini-label">
                CONTROL
              </span>
            </div>

            <div className="dashboard-card-content">

              <h2>
                Monthly Budget
              </h2>

              <p>
                Define category spending ceilings,
                monitor utilization, and understand
                how much remains for the month.
              </p>

            </div>

            <div className="dashboard-card-footer">

              <span>
                Open budget planner
              </span>

              <span className="card-arrow">
                →
              </span>

            </div>

          </button>

          {/* ----------------------------------------------------
              ALERTS
              ---------------------------------------------------- */}

          <button
            type="button"
            className="dashboard-action-card"
            onClick={() =>
              openPage('/alerts')
            }
          >

            <div className="dashboard-card-top">
              <span className="dashboard-icon">
                ◉
              </span>

              <span className="card-mini-label">
                WATCH
              </span>
            </div>

            <div className="dashboard-card-content">

              <h2>
                Alerts
              </h2>

              <p>
                Review threshold notifications and
                identify categories that need attention
                before overspending gets worse.
              </p>

            </div>

            <div className="dashboard-card-footer">

              <span>
                View notification center
              </span>

              <span className="card-arrow">
                →
              </span>

            </div>

          </button>

          {/* ----------------------------------------------------
              ADMIN CATEGORY MANAGEMENT
              ---------------------------------------------------- */}

          {isAdmin && (
            <button
              type="button"
              className="dashboard-action-card admin-card"
              onClick={() =>
                openPage(
                  '/categories'
                )
              }
            >

              <div className="dashboard-card-top">

                <span className="dashboard-icon admin-icon">
                  ◆
                </span>

                <span className="card-mini-label">
                  ADMIN
                </span>

              </div>

              <div className="dashboard-card-content">

                <h2>
                  Manage Categories
                </h2>

                <p>
                  Maintain the system-wide expense
                  classification taxonomy and keep
                  active spending categories organized.
                </p>

              </div>

              <div className="dashboard-card-footer">

                <span>
                  Open category management
                </span>

                <span className="card-arrow">
                  →
                </span>

              </div>

            </button>
          )}

        </div>

        {/* ======================================================
            LOWER INFORMATION PANEL
            ====================================================== */}

        <section className="dashboard-footer-panel">

          <div className="dashboard-footer-copy">

            <span className="footer-kicker">
              SPENDWISE METHOD
            </span>

            <h3>
              Track → Understand → Control
            </h3>

          </div>

          <div className="dashboard-footer-description">

            <p>
              Record an expense, understand its
              category, compare it with your monthly
              allocation, and respond when a threshold
              requires your attention.
            </p>

          </div>

        </section>

        {/* ======================================================
            SMALL TRUST / FEATURE STRIP
            ====================================================== */}

        <div className="dashboard-feature-strip">

          <span>
            <strong>01</strong>
            Account-scoped records
          </span>

          <span>
            <strong>02</strong>
            Predictive classification
          </span>

          <span>
            <strong>03</strong>
            Monthly budget control
          </span>

          <span>
            <strong>04</strong>
            Threshold-aware alerts
          </span>

        </div>

      </section>
    </main>
  );
}

export default Dashboard;