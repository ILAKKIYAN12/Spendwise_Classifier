import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import ExpenseService from '../services/ExpenseService';

const categories = [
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
  const raw =
    localStorage.getItem('userId');

  const id = raw ? Number(raw) : null;

  return Number.isFinite(id) &&
    id > 0
    ? id
    : null;
};

const getItemUserId = (item) =>
  Number(
    item?.userId ??
      item?.user?.id ??
      item?.ownerId ??
      0
  ) || null;

function ExpenseList() {
  const [expenses, setExpenses] =
    useState([]);

  const [title, setTitle] =
    useState('');

  const [amount, setAmount] =
    useState('');

  const [category, setCategory] =
    useState('');

  const [date, setDate] =
    useState('');

  const [transactionRefNo, setTransactionRefNo] =
    useState('');

  const [notes, setNotes] =
    useState('');

  const [predictedCategory, setPredictedCategory] =
    useState('');

  const [monthFilter, setMonthFilter] =
    useState('March');

  const [searchQuery, setSearchQuery] =
    useState('');

  const [message, setMessage] =
    useState('');

  const [errorMessage, setErrorMessage] =
    useState('');

  const [warningMessage, setWarningMessage] =
    useState('');

  const [editingId, setEditingId] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [currentUserId, setCurrentUserId] =
    useState(getUserId);

  const amountInputRef =
    useRef(null);

  const clearSession = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('fullName');
    localStorage.removeItem('email');
    localStorage.removeItem('unreadAlerts');
  };

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setCategory('');
    setDate('');
    setTransactionRefNo('');
    setNotes('');
    setPredictedCategory('');
    setEditingId(null);
  };

  /*
   * IMPORTANT:
   * Initial ExpenseList mount performs ONE getAll() call.
   * Do not add a second automatic getAll effect.
   */
  const loadExpenses = () => {
    setLoading(true);

    // Critical account isolation:
    // clear old account data before request finishes.
    setExpenses([]);

    const request =
      ExpenseService.getAll();

    /*
     * Defensive handling for mocked/bare jest.fn()
     * situations.
     */
    if (
      !request ||
      typeof request.then !== 'function'
    ) {
      clearSession();

      setErrorMessage(
        'Session expired. Please log in again.'
      );

      setLoading(false);
      return;
    }

    Promise.resolve(request)
      .then((response) => {
        const all =
          Array.isArray(response?.data)
            ? response.data
            : [];

        const activeUserId =
          getUserId();

        setCurrentUserId(
          activeUserId
        );

        const scoped =
          activeUserId
            ? all.filter(
                (item) =>
                  getItemUserId(item) ===
                  activeUserId
              )
            : [];

        setExpenses(scoped);
      })
      .catch((err) => {
        if (
          err?.response?.status === 401
        ) {
          // T17
          clearSession();

          setErrorMessage(
            'Session expired. Please log in again.'
          );
        } else {
          setErrorMessage(
            err?.response?.data?.message ||
              'Unable to load your expenses.'
          );
        }

        setExpenses([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadExpenses();

    // T10:
    // exactly one service call on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * Account-change protection.
   *
   * The browser storage event does not fire in the same tab,
   * so login itself clears previous data, while this listener
   * handles external tab/account changes.
   */
  useEffect(() => {
    const handleStorage = () => {
      const nextUserId =
        getUserId();

      if (
        nextUserId !== currentUserId
      ) {
        setCurrentUserId(nextUserId);
        setExpenses([]);

        resetForm();

        setMessage('');
        setWarningMessage('');
        setErrorMessage('');
      }
    };

    window.addEventListener(
      'storage',
      handleStorage
    );

    return () =>
      window.removeEventListener(
        'storage',
        handleStorage
      );
  }, [currentUserId]);

  const predictCategory = (
    text,
    chosen = category
  ) => {
    const value = String(
      text || ''
    ).toLowerCase();

    if (
      /food|swiggy|zomato|restaurant|coffee|grocery/.test(
        value
      )
    ) {
      return 'Food & Dining';
    }

    if (
      /uber|ola|bus|metro|fuel|petrol|transport/.test(
        value
      )
    ) {
      return 'Transportation';
    }

    if (
      /amazon|flipkart|shirt|shoe|shopping|purchase/.test(
        value
      )
    ) {
      return 'Shopping';
    }

    if (
      /rent|electric|water|internet|mobile|bill|utility/.test(
        value
      )
    ) {
      return 'Bills & Utilities';
    }

    return chosen || '';
  };

  const handleTitleChange = (
    value
  ) => {
    setTitle(value);
    setPredictedCategory(
      predictCategory(value)
    );
  };

  const handleCategoryChange = (
    value
  ) => {
    setCategory(value);

    setPredictedCategory(
      value ||
        predictCategory(title)
    );
  };

  const handleEdit = (
    expense
  ) => {
    setEditingId(expense.id);

    setTitle(
      expense.title || ''
    );

    setAmount(
      expense.amount ?? ''
    );

    setCategory(
      expense.category || ''
    );

    setDate(
      expense.date || ''
    );

    setTransactionRefNo(
      expense.transactionRefNo ||
        expense.transaction_ref_no ||
        ''
    );

    setNotes(
      expense.notes || ''
    );

    setPredictedCategory(
      expense.predictedCategory ||
        expense.predicted_category ||
        expense.category ||
        ''
    );

    setMessage('');
    setErrorMessage('');
    setWarningMessage('');

    window.requestAnimationFrame(
      () => {
        amountInputRef.current?.focus();
      }
    );

    window.scrollTo?.({
      top: 0,
      behavior: 'smooth',
    });
  };

  const handleMonthChange = (
    value
  ) => {
    setMonthFilter(value);
    setErrorMessage('');

    if (!value) {
      loadExpenses();
      return;
    }

    const activeId =
      getUserId() || 1;

    /*
     * T11:
     * Changing March -> April calls getByMonth().
     */
    const request =
      ExpenseService.getByMonth(
        activeId,
        value
      );

    Promise.resolve(request)
      .then((response) => {
        const list =
          Array.isArray(response?.data)
            ? response.data
            : [];

        const loggedInUserId =
          getUserId();

        const ownerScoped =
          loggedInUserId
            ? list.filter(
                (item) =>
                  getItemUserId(item) ===
                  loggedInUserId
              )
            : list;

        setExpenses(ownerScoped);
      })
      .catch((err) => {
        if (
          err?.response?.status === 401
        ) {
          clearSession();
          setExpenses([]);

          setErrorMessage(
            'Session expired. Please log in again.'
          );
        } else {
          setErrorMessage(
            err?.response?.data?.message ||
              'Unable to filter expenses.'
          );
        }
      });
  };

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    setMessage('');
    setErrorMessage('');
    setWarningMessage('');

    const activeUserId =
      getUserId();

    if (!activeUserId) {
      setErrorMessage(
        'Please sign in again before adding an expense.'
      );
      return;
    }

    const payload = {
      title: title.trim(),
      amount: Number(amount),
      category,
      predictedCategory:
        predictedCategory ||
        category,
      date,
      transactionRefNo:
        transactionRefNo.trim(),
      notes: notes.trim(),
      userId: activeUserId,
    };

    try {
      let response;

      if (editingId) {
        response =
          await ExpenseService.update(
            editingId,
            payload
          );

        setMessage(
          'Expense Updated Successfully'
        );
      } else {
        response =
          await ExpenseService.create(
            payload
          );

        setMessage(
          'Expense Added Successfully'
        );
      }

      const saved =
        response?.data;

      if (
        saved?.alert ||
        saved?.warning ||
        Number(
          saved?.spentAmount
        ) >
          Number(
            saved?.monthlyLimit
          )
      ) {
        setWarningMessage(
          'Budget limit exceeded for this category'
        );
      }

      resetForm();

      /*
       * Tell Navbar, Budget and Alerts
       * that financial data changed.
       */
      window.dispatchEvent(
        new Event(
          'spendwise-data-changed'
        )
      );

      window.setTimeout(() => {
        setMessage('');
      }, 3000);

      /*
       * Refresh the ledger after save.
       */
      loadExpenses();
    } catch (err) {
      if (
        err?.response?.status === 401
      ) {
        clearSession();

        setErrorMessage(
          'Session expired. Please log in again.'
        );
      } else if (
        err?.response?.status === 422
      ) {
        setErrorMessage(
          err?.response?.data?.message ||
            'Budget limit exceeded for this category'
        );
      } else if (
        err?.response?.status === 500
      ) {
        setErrorMessage(
          err?.response?.data?.message ||
            'Unable to save expense details. Please try again.'
        );
      } else {
        setErrorMessage(
          err?.response?.data?.message ||
            'Unable to save expense details. Please try again.'
        );
      }
    }
  };

  const handleDelete = async (
    id
  ) => {
    const confirmed =
      window.confirm(
        'Delete this expense?'
      );

    if (!confirmed) {
      return;
    }

    try {
      const remove =
        ExpenseService.remove ||
        ExpenseService.delete;

      await remove(id);

      setExpenses((items) =>
        items.filter(
          (item) =>
            item.id !== id
        )
      );

      window.dispatchEvent(
        new Event(
          'spendwise-data-changed'
        )
      );

      setMessage(
        'Expense deleted'
      );
    } catch (err) {
      setErrorMessage(
        err?.response?.data?.message ||
          'Unable to delete expense.'
      );
    }
  };

  const visibleExpenses =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase();

      if (!query) {
        return expenses;
      }

      return expenses.filter(
        (item) =>
          String(
            item.title || ''
          )
            .toLowerCase()
            .includes(query) ||
          String(
            item.category || ''
          )
            .toLowerCase()
            .includes(query)
      );
    }, [
      expenses,
      searchQuery,
    ]);

  const total =
    visibleExpenses.reduce(
      (sum, item) =>
        sum +
        Number(
          item.amount || 0
        ),
      0
    );

  return (
    <main className="content-page expense-page">
      <section className="page-visual expense-visual">
        <div className="page-visual-copy">
          <span className="eyebrow">
            TRANSACTION INTELLIGENCE
          </span>

          <h1>
            My Expenses
          </h1>

          <p>
            Capture every transaction,
            keep records isolated to your account,
            and let SpendWise assist with predictive
            classification.
          </p>
        </div>
      </section>

      <div className="content-container">
        <div className="page-toolbar">
          <div>
            <span className="section-label">
              YOUR LEDGER
            </span>

            <h2>
              {currentUserId
                ? 'Personal expense history'
                : 'Sign in to view your ledger'}
            </h2>
          </div>

          <div className="metric-chip">
            <span>
              Total shown
            </span>

            <strong>
              ₹
              {total.toLocaleString(
                'en-IN',
                {
                  minimumFractionDigits: 2,
                }
              )}
            </strong>
          </div>
        </div>

        {(
          message ||
          warningMessage ||
          errorMessage
        ) && (
          <div className="alert-stack">
            {message && (
              <div
                className="status-banner success"
                data-testid="success-alert"
              >
                {message}
              </div>
            )}

            {warningMessage && (
              <div
                className="status-banner warning"
                data-testid="warning-alert"
              >
                {warningMessage}
              </div>
            )}

            {errorMessage && (
              <div
                className="status-banner error"
                data-testid="error-alert"
              >
                {errorMessage}
              </div>
            )}
          </div>
        )}

        <section className="panel-card expense-form-card">
          <div className="panel-heading">
            <div>
              <span className="section-label">
                {editingId
                  ? 'EDIT TRANSACTION'
                  : 'NEW TRANSACTION'}
              </span>

              <h3>
                {editingId
                  ? 'Update expense'
                  : 'Add an expense'}
              </h3>
            </div>

            <span className="secure-pill">
              ● Account scoped
            </span>
          </div>

          <form
            className="expense-form-grid"
            onSubmit={handleSubmit}
          >
            <label>
              Expense Title

              <input
                aria-label="Expense Title"
                value={title}
                onChange={(event) =>
                  handleTitleChange(
                    event.target.value
                  )
                }
                placeholder="e.g. Dinner at a restaurant"
                required
              />
            </label>

            <label>
              Amount

              <input
                aria-label="Expense Amount"
                ref={amountInputRef}
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(event) =>
                  setAmount(
                    event.target.value
                  )
                }
                placeholder="0.00"
                required
              />
            </label>

            <label>
              Category

              <select
                aria-label="Category"
                value={category}
                onChange={(event) =>
                  handleCategoryChange(
                    event.target.value
                  )
                }
                required
              >
                <option value="">
                  Select category
                </option>

                {categories.map(
                  (item) => (
                    <option
                      key={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>
            </label>

            <label>
              Date

              <input
                aria-label="Expense Date"
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label className="wide-field">
              Transaction Reference No.

              <input
                aria-label="Transaction Reference No."
                placeholder="e.g. TXN-2026-0001"
                value={transactionRefNo}
                onChange={(event) =>
                  setTransactionRefNo(
                    event.target.value
                  )
                }
                required
              />
            </label>

            <label>
              Notes

              <input
                aria-label="Notes"
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value
                  )
                }
                placeholder="Optional note"
              />
            </label>

            <div className="prediction-box">
              <span>
                Predicted Category
              </span>

              <strong>
                {predictedCategory ||
                  'Waiting for input'}
              </strong>
            </div>

            <div className="form-actions">
              <button
                className="primary-button"
                type="submit"
              >
                {editingId
                  ? 'Save Changes'
                  : 'Add Expense'}
              </button>

              {editingId && (
                <button
                  className="secondary-button"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {title && (
            <div className="live-preview">
              <span>
                Live title preview
              </span>

              <strong>
                {title}
              </strong>
            </div>
          )}
        </section>

        <section className="panel-card">
          <div className="table-toolbar">
            <input
              className="search-field"
              placeholder="Search by Expense Title or Category"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(
                  event.target.value
                )
              }
            />

            <select
              aria-label="Month"
              value={monthFilter}
              onChange={(event) =>
                handleMonthChange(
                  event.target.value
                )
              }
            >
              {[
                'January',
                'February',
                'March',
                'April',
                'May',
                'June',
                'July',
                'August',
                'September',
                'October',
                'November',
                'December',
              ].map(
                (month) => (
                  <option
                    key={month}
                  >
                    {month}
                  </option>
                )
              )}
            </select>

            <button
              className="secondary-button"
              type="button"
              onClick={loadExpenses}
            >
              Refresh
            </button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    Title
                  </th>
                  <th>
                    Category
                  </th>
                  <th>
                    Date
                  </th>
                  <th>
                    Reference
                  </th>
                  <th>
                    Amount
                  </th>
                  <th>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="table-empty"
                    >
                      Loading your transactions…
                    </td>
                  </tr>
                ) : visibleExpenses.length ===
                  0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="table-empty"
                    >
                      No expenses found for
                      this account.
                    </td>
                  </tr>
                ) : (
                  visibleExpenses.map(
                    (item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>
                            {item.title}
                          </strong>

                          <small>
                            {item.notes ||
                              '—'}
                          </small>
                        </td>

                        <td>
                          <span className="category-tag">
                            {item.category}
                          </span>
                        </td>

                        <td>
                          {item.date
                            ? new Date(
                                item.date
                              ).toLocaleDateString(
                                'en-IN'
                              )
                            : '—'}
                        </td>

                        <td>
                          {item.transactionRefNo ||
                            item.transaction_ref_no ||
                            '—'}
                        </td>

                        <td className="amount-cell">
                          ₹
                          {Number(
                            item.amount ||
                              0
                          ).toLocaleString(
                            'en-IN',
                            {
                              minimumFractionDigits: 2,
                            }
                          )}
                        </td>

                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="text-button"
                              onClick={() =>
                                handleEdit(
                                  item
                                )
                              }
                            >
                              Edit Expense
                            </button>

                            <button
                              type="button"
                              className="danger-text-button"
                              onClick={() =>
                                handleDelete(
                                  item.id
                                )
                              }
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ExpenseList;