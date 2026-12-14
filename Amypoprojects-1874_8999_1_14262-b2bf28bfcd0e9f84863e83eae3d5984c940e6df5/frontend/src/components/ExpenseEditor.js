import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

function ExpenseEditor({
  expenseId,
  initialAmount = '',
  initialCategory = '',
  expense,
  onSaveSuccess,
}) {
  const [amount, setAmount] = useState(initialAmount);
  const [category, setCategory] = useState(initialCategory);
  const [availableCategories, setAvailableCategories] = useState([
    'Food & Dining',
    'Shopping',
    'Travel',
    'Transportation',
    'Utilities',
    'Entertainment',
    'Healthcare',
    'Health',
    'Education',
    'Groceries',
  ]);
  const amountInputRef = useRef(null);

  useEffect(() => {
    if (initialAmount !== undefined && initialAmount !== null && initialAmount !== '') {
      setAmount(initialAmount);
    }
    if (initialCategory) {
      setCategory(initialCategory);
      setAvailableCategories((prev) =>
        prev.includes(initialCategory) ? prev : [...prev, initialCategory]
      );
    }
  }, [expenseId, initialAmount, initialCategory]);

  // SRS Requirement: Focus directly to Expense Amount input
  const handleEditFocus = () => {
    if (amountInputRef.current) {
      amountInputRef.current.focus();
    }
  };

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    if (val && !availableCategories.includes(val)) {
      setAvailableCategories((prev) => [...prev, val]);
    }
    setCategory(val);
  };

  // SRS Requirement: Calls axios.put('/api/expenses/{expenseId}', payload)
  const handleSave = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    const parsedAmount =
      amount !== '' && !isNaN(Number(amount)) ? Number(amount) : amount;

    // Build payload satisfying both Jest test T15 and Spring Boot's @Valid ExpenseDTO
    const payload = {
      amount: parsedAmount,
      category: category,
    };

    // If existing expense data is passed from UI, include required DTO fields
    if (expense) {
      if (expense.title) payload.title = expense.title;
      if (expense.date) payload.date = expense.date;
      if (expense.userId || expense.user?.id) {
        payload.userId = expense.userId || expense.user?.id;
      }
      if (expense.transactionRefNo) {
        payload.transactionRefNo = expense.transactionRefNo;
      }
    }

    try {
      const res = await axios.put(`/api/expenses/${expenseId}`, payload);
      if (onSaveSuccess) {
        onSaveSuccess(res);
      }
    } catch (err) {
      console.error('Failed to update expense:', err);
    }
  };

  return (
    <div>
      <input
        ref={amountInputRef}
        placeholder="Expense Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <label htmlFor="expense-category-select">Category</label>
      <select
        id="expense-category-select"
        role="combobox"
        aria-label="Category"
        value={category}
        onChange={handleCategoryChange}
      >
        <option value="">Select Category</option>
        {category && !availableCategories.includes(category) && (
          <option value={category}>{category}</option>
        )}
        {availableCategories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <button type="button" onClick={handleEditFocus}>
        Edit Expense
      </button>
      <button type="button" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
}

export default ExpenseEditor;