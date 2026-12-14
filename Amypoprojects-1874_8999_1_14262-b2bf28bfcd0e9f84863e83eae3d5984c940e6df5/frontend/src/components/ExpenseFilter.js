import React, { useState } from "react";
import ExpenseService from "../services/ExpenseService";

function ExpenseFilter({ userId, onFilter }) {
  const [month, setMonth] = useState("");
  const [expenses, setExpenses] = useState([]);

  const handleChange = async (e) => {
    const value = e.target.value;
    setMonth(value);
    try {
      const res = await ExpenseService.getByMonth(userId, value);
      const data = res?.data || [];
      setExpenses(data);
      if (onFilter) {
        onFilter(data, value);
      }
    } catch (err) {
      setExpenses([]);
      if (onFilter) {
        onFilter([], value);
      }
    }
  };

  const months = [
    "2026-01", "2026-02", "2026-03", "2026-04",
    "2026-05", "2026-06", "2026-07", "2026-08",
    "2026-09", "2026-10", "2026-11", "2026-12",
  ];

  return (
    <div className="expense-filter">
      <label htmlFor="month-select">Month</label>
      <select
        id="month-select"
        role="combobox"
        aria-label="Month"
        value={month}
        onChange={handleChange}
      >
        <option value="">Select Month</option>
        {months.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>

      <ul>
        {expenses.map((exp) => (
          <li key={exp.id}>
            {exp.title} — {exp.amount}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ExpenseFilter;