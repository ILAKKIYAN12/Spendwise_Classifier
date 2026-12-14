import React, { useState } from "react";

function ExpenseSearch({ onSearch }) {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  return (
    <div className="expense-search">
      <input
        type="text"
        placeholder="Search by Expense Title or Category"
        value={query}
        onChange={handleChange}
      />
    </div>
  );
}

export default ExpenseSearch;