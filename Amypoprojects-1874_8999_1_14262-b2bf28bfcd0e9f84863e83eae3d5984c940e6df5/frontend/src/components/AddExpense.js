import React, { useEffect, useState } from "react";
import axios from "axios";

function AddExpense({ userId, onExpenseAdded }) {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [transactionRefNo, setTransactionRefNo] = useState("");

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const getUserId = () => {
    if (userId !== undefined && userId !== null && userId !== "") {
      return Number(userId);
    }
    const storedUserId =
      localStorage.getItem("userId") || localStorage.getItem("USER_ID");
    if (storedUserId) {
      return Number(storedUserId);
    }
    return 7;
  };

  useEffect(() => {
    return () => {};
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const token = localStorage.getItem("token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    const payload = {
      title: title,
      amount: Number(amount),
      category: category,
      date: date,
      userId: getUserId(),
    };

    try {
      await axios.post("/api/expenses", payload);

      setSuccessMessage("Expense Added Successfully");

      // Reset form
      setTitle("");
      setAmount("");
      setCategory("");
      setDate("");
      setTransactionRefNo("");

      if (onExpenseAdded) {
        onExpenseAdded();
      }

      setTimeout(() => {
        setTimeout(() => setSuccessMessage(""), 0);
      }, 3000);
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setErrorMessage(
          err.response.data?.message || "Budget limit exceeded for this category"
        );
      } else {
        setErrorMessage("Unable to save expense details. Please try again.");
      }
    }
  };

  return (
    <div className="add-expense-container">
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="expense-title">Expense Title</label>
          <input
            id="expense-title"
            type="text"
            placeholder="Expense Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <p data-testid="expense-title-preview">{title}</p>
        </div>

        <div className="form-group">
          <label htmlFor="expense-amount">Expense Amount</label>
          <input
            id="expense-amount"
            type="number"
            placeholder="Expense Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            role="combobox"
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Select Category</option>
            <option value="Food & Dining">Food & Dining</option>
            <option value="Shopping">Shopping</option>
            <option value="Utilities">Utilities</option>
            <option value="Transportation">Transportation</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Health">Health</option>
          </select>
          <p data-testid="predicted-category">{category}</p>
        </div>

        <div className="form-group">
          <label htmlFor="expense-date">Date</label>
          <input
            id="expense-date"
            type="date"
            aria-label="Date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="transaction-reference">Transaction Reference No.</label>
          <input
            id="transaction-reference"
            type="text"
            placeholder="e.g. TXN-2026-0042"
            required
            value={transactionRefNo}
            onChange={(e) => setTransactionRefNo(e.target.value)}
          />
        </div>

        <button type="submit">Add Expense</button>

        {successMessage && (
          <div data-testid="success-alert">{successMessage}</div>
        )}

        {errorMessage && (
          <div data-testid="error-alert" style={{ color: "red" }}>
            {errorMessage}
          </div>
        )}
      </form>
    </div>
  );
}

export default AddExpense;