import React, {
  useEffect,
  useMemo,
  useState,
} from 'react';

import BudgetService from '../services/BudgetService';
import ExpenseService from '../services/ExpenseService';

/* =========================================================
   CATEGORY HELPERS
   ========================================================= */

const DEFAULT_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Bills & Utilities',
  'Entertainment',
  'Healthcare',
  'Education',
  'Travel',
  'Other',
];

const getUserId = () => {
  const value = Number(
    localStorage.getItem('userId')
  );

  return Number.isFinite(value) &&
    value > 0
    ? value
    : null;
};

/*
 * Backend can return:
 *
 * "Food & Dining"
 *
 * OR:
 *
 * {
 *   id: 1,
 *   name: "Food & Dining",
 *   description: "...",
 *   iconCode: "...",
 *   colorHex: "...",
 *   isActive: true
 * }
 *
 * Never render the object directly.
 */
const getCategoryName = (value) => {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'object') {
    return (
      value.name ||
      value.categoryName ||
      value.title ||
      ''
    );
  }

  return String(value);
};

const getEntityUserId = (entity) => {
  return (
    Number(
      entity?.userId ??
        entity?.user?.id ??
        entity?.ownerId ??
        0
    ) || null
  );
};

const normalizeMonth = (value) => {
  if (!value) {
    return '';
  }

  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}/.test(value)
  ) {
    return value.slice(0, 7);
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return String(value).slice(0, 7);
  }

  return `${parsed.getFullYear()}-${String(
    parsed.getMonth() + 1
  ).padStart(2, '0')}`;
};

/* =========================================================
   COMPONENT
   ========================================================= */

function BudgetList() {
  const [budgets, setBudgets] = useState([]);
  const [expenses, setExpenses] = useState([]);

  const [category, setCategory] = useState(
    'Food & Dining'
  );

  const [monthlyLimit, setMonthlyLimit] =
    useState('');

  const [monthYear, setMonthYear] =
    useState(() =>
      new Date()
        .toISOString()
        .slice(0, 7)
    );

  const [alertThreshold, setAlertThreshold] =
    useState('80');

  const [editingId, setEditingId] =
    useState(null);

  const [message, setMessage] =
    useState('');

  const [errorMessage, setErrorMessage] =
    useState('');

  const [loading, setLoading] =
    useState(true);

  const currentUserId =
    getUserId();

  /* =======================================================
     LOAD DATA
     ======================================================= */

  const refreshData = async ({
    silent = false,
  } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    if (!currentUserId) {
      setBudgets([]);
      setExpenses([]);

      if (!silent) {
        setLoading(false);
      }

      return;
    }

    try {
      const [
        budgetResponse,
        expenseResponse,
      ] = await Promise.all([
        BudgetService.getByUser
          ? BudgetService.getByUser(
              currentUserId
            )
          : BudgetService.getAll(),

        ExpenseService.getAll(),
      ]);

      const rawBudgets =
        Array.isArray(
          budgetResponse?.data
        )
          ? budgetResponse.data
          : [];

      const rawExpenses =
        Array.isArray(
          expenseResponse?.data
        )
          ? expenseResponse.data
          : [];

      /*
       * Strict account isolation.
       */
      const userBudgets =
        rawBudgets.filter(
          (budget) =>
            getEntityUserId(
              budget
            ) === currentUserId
        );

      const userExpenses =
        rawExpenses.filter(
          (expense) =>
            getEntityUserId(
              expense
            ) === currentUserId
        );

      setBudgets(userBudgets);
      setExpenses(userExpenses);
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          'Unable to load your budget data.'
      );
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    refreshData();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  /* =======================================================
     LIVE EXPENSE -> BUDGET REFRESH
     ======================================================= */

  useEffect(() => {
    const handleDataChange = () => {
      refreshData({
        silent: true,
      });
    };

    window.addEventListener(
      'spendwise-data-changed',
      handleDataChange
    );

    return () => {
      window.removeEventListener(
        'spendwise-data-changed',
        handleDataChange
      );
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUserId]);

  /* =======================================================
     CALCULATE BUDGETS
     ======================================================= */

  const calculatedBudgets = useMemo(() => {
    return budgets.map((budget) => {
      /*
       * FIX FOR YOUR CURRENT CRASH:
       *
       * budget.category may be an OBJECT.
       */
      const budgetCategory =
        getCategoryName(
          budget.categoryName ??
            budget.category
        );

      const budgetMonth =
        normalizeMonth(
          budget.monthYear ??
            budget.month_year
        );

      /*
       * Match expenses by:
       *
       * 1. same category
       * 2. same month
       */
      const matchingExpenses =
        expenses.filter(
          (expense) => {
            const expenseCategory =
              getCategoryName(
                expense.categoryName ??
                  expense.category
              );

            const expenseMonth =
              normalizeMonth(
                expense.date
              );

            return (
              expenseCategory ===
                budgetCategory &&
              (
                !budgetMonth ||
                expenseMonth ===
                  budgetMonth
              )
            );
          }
        );

      const calculatedSpent =
        matchingExpenses.reduce(
          (sum, expense) =>
            sum +
            Number(
              expense.amount || 0
            ),
          0
        );

      const backendSpent =
        Number(
          budget.spentAmount ??
            budget.spent_amount ??
            0
        );

      const effectiveSpent =
        matchingExpenses.length > 0
          ? calculatedSpent
          : backendSpent;

      const limit =
        Number(
          budget.monthlyLimit ??
            budget.monthly_limit ??
            0
        );

      const threshold =
        Number(
          budget.alertThreshold ??
            budget.alert_threshold ??
            80
        );

      const percentage =
        limit > 0
          ? (effectiveSpent / limit) *
            100
          : 0;

      return {
        ...budget,

        /*
         * ALWAYS store a printable string.
         */
        categoryName:
          budgetCategory,

        monthYear:
          budget.monthYear ??
          budget.month_year ??
          '',

        spent:
          effectiveSpent,

        limit,

        threshold,

        percentage,
      };
    });
  }, [
    budgets,
    expenses,
  ]);

  /* =======================================================
     SUMMARY VALUES
     ======================================================= */

  const totalLimit =
    calculatedBudgets.reduce(
      (sum, budget) =>
        sum + budget.limit,
      0
    );

  const totalSpent =
    calculatedBudgets.reduce(
      (sum, budget) =>
        sum + budget.spent,
      0
    );

  const remaining =
    Math.max(
      totalLimit - totalSpent,
      0
    );

  const overBudgetCount =
    calculatedBudgets.filter(
      (budget) =>
        budget.percentage >= 100
    ).length;

  /* =======================================================
     FORM
     ======================================================= */

  const submitBudget = async (
    event
  ) => {
    event.preventDefault();

    setMessage('');
    setErrorMessage('');

    if (!currentUserId) {
      setErrorMessage(
        'Please sign in before creating a budget.'
      );

      return;
    }

    const payload = {
      category,
      categoryName: category,
      monthlyLimit:
        Number(monthlyLimit),
      monthYear,
      alertThreshold:
        Number(alertThreshold),
      userId:
        currentUserId,
    };

    try {
      const response = editingId
        ? await BudgetService.update(
            editingId,
            payload
          )
        : await BudgetService.create(
            payload
          );

      const saved =
        response?.data || {
          ...payload,
          id: `local-${Date.now()}`,
        };

      /*
       * Normalize backend category object
       * immediately.
       */
      const normalized = {
        ...saved,

        id:
          saved.id ??
          `local-${Date.now()}`,

        userId:
          getEntityUserId(saved) ||
          currentUserId,

        categoryName:
          getCategoryName(
            saved.categoryName ??
              saved.category ??
              category
          ),

        monthYear:
          saved.monthYear ??
          saved.month_year ??
          monthYear,

        monthlyLimit:
          Number(
            saved.monthlyLimit ??
              saved.monthly_limit ??
              monthlyLimit
          ),

        alertThreshold:
          Number(
            saved.alertThreshold ??
              saved.alert_threshold ??
              alertThreshold
          ),

        /*
         * Preserve backend returned spent value.
         */
        spentAmount:
          Number(
            saved.spentAmount ??
              saved.spent_amount ??
              0
          ),
      };

      setBudgets((previous) => {
        if (editingId) {
          return previous.map(
            (item) =>
              Number(item.id) ===
              Number(editingId)
                ? {
                    ...item,
                    ...normalized,
                  }
                : item
          );
        }

        return [
          ...previous,
          normalized,
        ];
      });

      setMessage(
        editingId
          ? 'Budget updated successfully.'
          : 'Budget created successfully.'
      );

      setEditingId(null);
      setMonthlyLimit('');

      /*
       * Notify:
       * Navbar
       * Alerts
       * Expense page
       */
      window.dispatchEvent(
        new Event(
          'spendwise-data-changed'
        )
      );

      /*
       * Reconcile with server silently.
       */
      await refreshData({
        silent: true,
      });
    } catch (err) {
      if (
        err?.response?.status ===
        401
      ) {
        localStorage.removeItem(
          'token'
        );

        localStorage.removeItem(
          'role'
        );

        localStorage.removeItem(
          'userId'
        );

        setErrorMessage(
          'Session expired. Please log in again.'
        );

        return;
      }

      setErrorMessage(
        err?.response?.data?.message ||
          'Unable to save the budget.'
      );
    }
  };

  /* =======================================================
     EDIT
     ======================================================= */

  const handleEdit = (
    budget
  ) => {
    const printableCategory =
      getCategoryName(
        budget.categoryName ??
          budget.category
      );

    setEditingId(
      budget.id
    );

    setCategory(
      printableCategory
    );

    setMonthlyLimit(
      String(
        budget.limit ??
          budget.monthlyLimit ??
          ''
      )
    );

    setMonthYear(
      normalizeMonth(
        budget.monthYear
      )
    );

    setAlertThreshold(
      String(
        budget.threshold ??
          budget.alertThreshold ??
          80
      )
    );

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  /* =======================================================
     DELETE
     ======================================================= */

  const handleDelete = async (
    id
  ) => {
    const confirmed =
      window.confirm(
        'Delete this budget?'
      );

    if (!confirmed) {
      return;
    }

    try {
      await BudgetService.remove(id);

      setBudgets((previous) =>
        previous.filter(
          (budget) =>
            budget.id !== id
        )
      );

      window.dispatchEvent(
        new Event(
          'spendwise-data-changed'
        )
      );

      setMessage(
        'Budget deleted successfully.'
      );
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          'Unable to delete this budget.'
      );
    }
  };

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <main className="content-page budget-page">

      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="page-visual budget-visual">

        <div className="page-visual-copy">

          <span className="eyebrow">
            MONTHLY FINANCIAL CONTROL
          </span>

          <h1>
            My Budget
          </h1>

          <p>
            Create category-based spending limits,
            track real-time utilization, and stay
            ahead of your monthly financial targets.
          </p>

        </div>

      </section>

      <div className="content-container">

        {/* ===================================================
            MESSAGES
            =================================================== */}

        {(message ||
          errorMessage) && (
          <div className="alert-stack">

            {message && (
              <div className="status-banner success">
                ✓ {message}
              </div>
            )}

            {errorMessage && (
              <div className="status-banner error">
                {errorMessage}
              </div>
            )}

          </div>
        )}

        {/* ===================================================
            STATISTICS
            =================================================== */}

        <section className="stats-grid">

          <div className="stat-card luxury-stat">
            <span>
              Total Budget
            </span>

            <strong>
              ₹
              {totalLimit.toLocaleString(
                'en-IN'
              )}
            </strong>

            <small>
              Across your categories
            </small>
          </div>

          <div className="stat-card luxury-stat">
            <span>
              Total Spent
            </span>

            <strong>
              ₹
              {totalSpent.toLocaleString(
                'en-IN'
              )}
            </strong>

            <small>
              Matched to active months
            </small>
          </div>

          <div className="stat-card luxury-stat">
            <span>
              Remaining
            </span>

            <strong>
              ₹
              {remaining.toLocaleString(
                'en-IN'
              )}
            </strong>

            <small>
              Available allocation
            </small>
          </div>

          <div
            className={`stat-card luxury-stat ${
              overBudgetCount > 0
                ? 'stat-danger'
                : ''
            }`}
          >
            <span>
              Over Limit
            </span>

            <strong>
              {overBudgetCount}
            </strong>

            <small>
              Categories requiring attention
            </small>
          </div>

        </section>

        {/* ===================================================
            CREATE / EDIT
            =================================================== */}

        <section className="panel-card glass-panel">

          <div className="panel-heading">

            <div>
              <span className="section-label">
                {editingId
                  ? 'BUDGET EDITOR'
                  : 'SMART ALLOCATION'}
              </span>

              <h3>
                {editingId
                  ? 'Update your monthly budget'
                  : 'Create a monthly budget'}
              </h3>
            </div>

            <span className="secure-pill">
              ● ACCOUNT SCOPED
            </span>

          </div>

          <form
            className="expense-form-grid"
            onSubmit={
              submitBudget
            }
          >

            <label>
              Category

              <select
                value={category}
                onChange={(event) =>
                  setCategory(
                    event.target.value
                  )
                }
                required
              >
                {DEFAULT_CATEGORIES.map(
                  (item) => (
                    <option
                      value={item}
                      key={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>
            </label>

            <label>
              Monthly Limit

              <input
                type="number"
                min="0"
                step="0.01"
                value={
                  monthlyLimit
                }
                onChange={(event) =>
                  setMonthlyLimit(
                    event.target.value
                  )
                }
                placeholder="25000"
                required
              />
            </label>

            <label>
              Month

              <input
                type="month"
                value={
                  monthYear
                }
                onChange={(event) =>
                  setMonthYear(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Alert Threshold

              <input
                type="number"
                min="1"
                max="100"
                value={
                  alertThreshold
                }
                onChange={(event) =>
                  setAlertThreshold(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <div className="form-actions">

              <button
                type="submit"
                className="primary-button"
              >
                {editingId
                  ? 'Update Budget'
                  : 'Submit Budget'}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setEditingId(
                      null
                    );

                    setMonthlyLimit(
                      ''
                    );
                  }}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>

        </section>

        {/* ===================================================
            BUDGET CARDS
            =================================================== */}

        <section className="budget-grid">

          {loading ? (
            <div className="panel-card table-empty">
              Loading your budgets…
            </div>
          ) : calculatedBudgets.length ===
            0 ? (
            <div className="panel-card table-empty empty-budget">
              <div className="empty-budget-icon">
                ◇
              </div>

              <h3>
                No budgets created yet
              </h3>

              <p>
                Create your first category budget
                above to start tracking your monthly
                financial limits.
              </p>
            </div>
          ) : (
            calculatedBudgets.map(
              (budget) => {
                const isDanger =
                  budget.percentage >=
                  100;

                const isWarning =
                  budget.percentage >=
                  budget.threshold;

                const status =
                  isDanger
                    ? 'Over limit'
                    : isWarning
                    ? 'Threshold reached'
                    : 'On track';

                const statusClass =
                  isDanger
                    ? 'danger'
                    : isWarning
                    ? 'warning'
                    : 'safe';

                return (
                  <article
                    key={budget.id}
                    className={`budget-card luxury-budget-card ${
                      isDanger
                        ? 'budget-danger'
                        : isWarning
                        ? 'budget-warning'
                        : ''
                    }`}
                  >

                    <div className="budget-card-top">

                      <div>
                        <span className="section-label">
                          {normalizeMonth(
                            budget.monthYear
                          )}
                        </span>

                        {/* IMPORTANT:
                            categoryName is always a STRING */}
                        <h3>
                          {String(
                            budget.categoryName ||
                              'Uncategorized'
                          )}
                        </h3>
                      </div>

                      <span
                        className={`budget-status ${statusClass}`}
                      >
                        {status}
                      </span>

                    </div>

                    <div className="budget-numbers">

                      <div>
                        <small>
                          Spent
                        </small>

                        <strong>
                          ₹
                          {budget.spent.toLocaleString(
                            'en-IN'
                          )}
                        </strong>
                      </div>

                      <div>
                        <small>
                          Limit
                        </small>

                        <strong>
                          ₹
                          {budget.limit.toLocaleString(
                            'en-IN'
                          )}
                        </strong>
                      </div>

                      <div>
                        <small>
                          Remaining
                        </small>

                        <strong>
                          ₹
                          {Math.max(
                            budget.limit -
                              budget.spent,
                            0
                          ).toLocaleString(
                            'en-IN'
                          )}
                        </strong>
                      </div>

                    </div>

                    <div className="budget-progress-label">
                      <span>
                        Utilization
                      </span>

                      <strong>
                        {Math.round(
                          budget.percentage
                        )}
                        %
                      </strong>
                    </div>

                    <div className="progress-track luxury-progress">
                      <span
                        style={{
                          width: `${Math.min(
                            budget.percentage,
                            100
                          )}%`,
                        }}
                      />
                    </div>

                    <p className="budget-meta">
                      Alert threshold:{' '}
                      {budget.threshold}%
                    </p>

                    <div className="row-actions">
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          handleEdit(
                            budget
                          )
                        }
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="danger-text-button"
                        onClick={() =>
                          handleDelete(
                            budget.id
                          )
                        }
                      >
                        Delete
                      </button>
                    </div>

                  </article>
                );
              }
            )
          )}

        </section>

      </div>
    </main>
  );
}

export default BudgetList;